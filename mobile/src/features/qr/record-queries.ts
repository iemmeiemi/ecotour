import { useQuery } from '@tanstack/react-query';
import { useRuntime, useSession } from '../../providers/session';
import { useBookingAccount } from '../booking/use-booking-record';
import { ApiError } from '../../services/api/errors';

export function useParticipationRecord(id?: string, verificationId?: string) {
  const { api } = useRuntime();
  const { session, status } = useSession();
  const account = useBookingAccount();
  const allowed = status === 'authenticated' && account.isSuccess;
  const token = () => { const value = session.getToken(); if (!value) throw new ApiError('unauthorized', 'Please sign in.'); return value; };
  const verification = useQuery({ queryKey: ['private', 'verification', account.data?.id, verificationId], enabled: allowed && !!verificationId, retry: false,
    queryFn: ({ signal }) => api.verification(token(), verificationId!, signal) });
  const participationId = verificationId ? verification.data?.participationId : id;
  const participation = useQuery({ queryKey: ['private', 'participation', account.data?.id, participationId], enabled: allowed && !!participationId, retry: false,
    queryFn: async ({ signal }) => {
      const value = await api.participation(token(), participationId!, signal);
      if (value.userId !== account.data?.id) throw new ApiError('forbidden', 'This record belongs to another account.');
      return value;
    } });
  const valid = allowed && participation.isSuccess && (!verificationId || verification.isSuccess);
  const mission = useQuery({ queryKey: ['public', 'missions', participation.data?.missionId], enabled: valid, queryFn: ({ signal }) => api.mission(participation.data!.missionId, signal) });
  const verifications = useQuery({ queryKey: ['private', 'participation-verifications', account.data?.id, participationId], enabled: valid && !verificationId,
    queryFn: ({ signal }) => api.verifications(token(), participationId!, signal) });
  return { api, token, account, allowed, verification, participation, mission, verifications, valid };
}
