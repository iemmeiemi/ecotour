import { useQuery } from '@tanstack/react-query';
import { useRuntime, useSession } from '../../providers/session';
import { meKey } from '../../providers/session-manager';
import { ApiError } from '../../services/api/errors';
import { sampleBookingAdapter, sampleBookingEnabled } from './sample-booking-adapter';

export function useBookingAccount(enabled = true) {
  const { api } = useRuntime();
  const { status, session } = useSession();
  return useQuery({ queryKey: meKey, enabled: enabled && status === 'authenticated', queryFn: ({ signal }) => {
    const token = session.getToken();
    if (!token) throw new ApiError('unauthorized', 'Please log in.');
    return api.me(token, signal);
  } });
}

export function useBookingRecord(id: string) {
  const { api } = useRuntime();
  const { session, status } = useSession();
  const sample = id.startsWith('sample-booking-');
  const account = useBookingAccount(!sample);
  const allowed = sample ? sampleBookingEnabled() : status === 'authenticated' && !!account.data && !account.isError;
  const source = sample ? sampleBookingAdapter : api;
  const booking = useQuery({ queryKey: [sample ? 'sample' : 'private', 'booking', sample ? 'sample-guest' : account.data?.id, id], enabled: !!id && allowed,
    queryFn: async ({ signal }) => {
      if (sample) return (await sampleBookingAdapter.booking(id)).booking;
      const token = session.getToken();
      if (!token) throw new ApiError('unauthorized', 'Please log in.');
      const value = await api.booking(token, id, signal);
      if (value.userId !== account.data!.id) throw new ApiError('forbidden', 'This booking is not available to this account.');
      return value;
    },
  });
  const occurrence = useQuery({ queryKey: [sample ? 'sample' : 'public', 'schedule-occurrences', booking.data?.occurrenceId], enabled: !!booking.data && allowed, queryFn: ({ signal }) => source.occurrence(booking.data!.occurrenceId, signal) });
  const experience = useQuery({ queryKey: [sample ? 'sample' : 'public', 'experiences', occurrence.data?.experienceId], enabled: !!occurrence.data && !!booking.data && allowed, queryFn: ({ signal }) => source.experience(occurrence.data!.experienceId, signal) });
  return { account, booking, occurrence, experience, sample, allowed };
}
