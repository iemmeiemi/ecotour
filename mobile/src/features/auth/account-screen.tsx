import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { AppText, Button, Card, Feedback, Loading, Screen } from '../../components/ui';
import { ConnectivityNotice, DataFreshness } from '../../components/ui/connectivity';
import { useRuntime, useSession } from '../../providers/session';
import { meKey } from '../../providers/session-manager';
import { ApiError, errorMessage } from '../../services/api/errors';

export function AccountScreen() {
  const { api } = useRuntime();
  const { session, status } = useSession();
  const query = useQuery({ queryKey: meKey, enabled: status === 'authenticated', queryFn: ({ signal }) => {
    const token = session.getToken();
    if (!token) throw new ApiError('unauthorized', 'Vui lòng đăng nhập.');
    return api.me(token, signal);
  } });
  return <Screen><AppText variant="title">Tài khoản của tôi</AppText><ConnectivityNotice />
    {query.isPending && <Loading />}
    {query.isError && <Feedback title="Chưa cập nhật được tài khoản" message={errorMessage(query.error)} retry={() => { void query.refetch(); }} />}
    {status === 'authenticated' && query.data && <><DataFreshness updatedAt={query.dataUpdatedAt} fetching={query.isFetching} stale={query.isStale} /><Card><AppText variant="heading">{query.data.displayName}</AppText><AppText>{query.data.email}</AppText><AppText>Vai trò: {query.data.role}</AppText></Card></>}
    <Button title="Quét QR" onPress={() => router.push('/scan')} />
    <Button title="Đăng xuất" secondary onPress={() => { void session.logout(); router.replace('/'); }} />
  </Screen>;
}
