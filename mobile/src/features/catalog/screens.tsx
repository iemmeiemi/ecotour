import { FlatList, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { AppText, Button, Card, Feedback, Loading, Screen, styles } from '../../components/ui';
import { ConnectivityNotice, DataFreshness } from '../../components/ui/connectivity';
import { useRuntime, useSession } from '../../providers/session';
import { errorMessage } from '../../services/api/errors';
import { theme } from '../../theme/tokens';
import { toMission } from './model';

export function MissionListScreen() {
  const { api } = useRuntime();
  const { status } = useSession();
  const query = useQuery({ queryKey: ['public', 'missions'], queryFn: ({ signal }) => api.missions(signal), select: data => data.map(toMission) });
  return <Screen scroll={false}><FlatList data={query.data ?? []} keyExtractor={item => item.id} contentContainerStyle={styles.content}
    refreshing={query.isRefetching} onRefresh={() => { void query.refetch(); }}
    ListHeaderComponent={<View style={styles.gap}>
      <Ionicons name="leaf-outline" size={32} color={theme.color.forest} accessible={false} />
      <AppText variant="title">Khám phá cùng cộng đồng</AppText>
      <AppText>Các Mission đang được công bố trên EcoTour.</AppText>
      <Button title={status === 'authenticated' ? 'Tài khoản của tôi' : 'Đăng nhập'} secondary onPress={() => router.push(status === 'authenticated' ? '/account' : '/login')} />
      <ConnectivityNotice />
      <DataFreshness updatedAt={query.dataUpdatedAt} fetching={query.isFetching} stale={query.isStale} />
      {query.isError && <Feedback title="Chưa tải được Mission" message={errorMessage(query.error)} retry={() => { void query.refetch(); }} />}
    </View>}
    ListEmptyComponent={query.isPending ? (query.fetchStatus === 'paused' ? <Feedback title="Đang chờ kết nối" message="Kết nối mạng để tải danh sách Mission." retry={() => { void query.refetch(); }} /> : <Loading />) : !query.isError ? <Feedback title="Chưa có Mission" message="Hãy quay lại khi cộng đồng công bố hoạt động mới." /> : null}
    renderItem={({ item }) => <Card><AppText variant="heading">{item.title}</AppText>{item.description && <AppText>{item.description}</AppText>}<Button title={`Xem Mission: ${item.title}`} secondary onPress={() => router.push({ pathname: '/missions/[id]', params: { id: item.id } })} /></Card>}
  /></Screen>;
}
export function MissionDetailScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const id = typeof params.id === 'string' ? params.id : '';
  const { api } = useRuntime();
  const query = useQuery({ queryKey: ['public', 'missions', id], queryFn: ({ signal }) => api.mission(id, signal), enabled: !!id, select: toMission });
  return <Screen><ConnectivityNotice />
    {query.isPending && (query.fetchStatus === 'paused' ? <Feedback title="Đang chờ kết nối" /> : <Loading />)}
    {query.isError && <Feedback title="Chưa tải được chi tiết" message={errorMessage(query.error)} retry={() => { void query.refetch(); }} />}
    {query.data && <><DataFreshness updatedAt={query.dataUpdatedAt} fetching={query.isFetching} stale={query.isStale} /><AppText variant="title">{query.data.title}</AppText><Card><AppText>{query.data.description ?? 'Cộng đồng chưa bổ sung mô tả.'}</AppText></Card><AppText variant="muted">Mission và dịch vụ Experience có thể đặt là hai nội dung khác nhau. Việc quét QR không tự xác nhận hoàn thành Mission.</AppText><Button title="Làm mới" secondary onPress={() => { void query.refetch(); }} /></>}
  </Screen>;
}
