import { useQuery } from '@tanstack/react-query';
import { useRuntime, useSession } from '../../providers/session';
import { ApiError } from '../../services/api/errors';
import { useBookingAccount } from './use-booking-record';

export function useTravelerBookings() {
  const { api } = useRuntime(); const { status, session } = useSession(); const account = useBookingAccount();
  const query = useQuery({ queryKey: ['private', 'bookings', account.data?.id], enabled: status === 'authenticated' && account.isSuccess, queryFn: async ({ signal }) => {
    const token = session.getToken(); if (!token) throw new ApiError('unauthorized', 'Please log in.');
    return (await api.bookings(token, signal)).filter(item => item.userId === account.data!.id);
  } });
  return { account, query };
}
