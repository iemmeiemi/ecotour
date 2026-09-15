import { useQuery } from '@tanstack/react-query';
import { useRuntime, useSession } from '../../providers/session';
import { meKey } from '../../providers/session-manager';
import { ApiError } from '../../services/api/errors';

export function useTravelerProfile() {
  const { traveler } = useRuntime();
  const { session, status } = useSession();
  return useQuery({ queryKey: meKey, enabled: status === 'authenticated', queryFn: ({ signal }) => {
    const token = session.getToken();
    if (!token) throw new ApiError('unauthorized', 'Please sign in.');
    return traveler.profile(token, signal);
  } });
}
export function useJournal() {
  const { traveler } = useRuntime();
  const { status } = useSession();
  // Private prefix ensures logout cancels and removes this cache, including late responses.
  return useQuery({ queryKey: ['private', 'journal'], enabled: status === 'authenticated', queryFn: ({ signal }) => traveler.journal(signal) });
}
export function useProfileExtras() {
  const { traveler } = useRuntime();
  const { status } = useSession();
  return useQuery({ queryKey: ['private', 'profile-extras'], enabled: status === 'authenticated', queryFn: ({ signal }) => traveler.profileExtras(signal) });
}
