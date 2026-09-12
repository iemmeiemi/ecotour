import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react-native';
import { MissionListScreen, MissionDetailScreen } from '../screens';
import { missionFixture } from '../../../fixtures/testing';
import { ApiError } from '../../../services/api/errors';
import { deferred } from '../../../utils/deferred';
import type { MissionDto } from '../../../services/api/dto';
const mockApi = { missions: jest.fn(), mission: jest.fn() };
const mockPush = jest.fn();
jest.mock('../../../providers/session', () => ({ useRuntime: () => ({ api: mockApi }), useSession: () => ({ status: 'guest' }) }));
jest.mock('expo-router', () => ({ router: { push: (...args: unknown[]) => mockPush(...args) }, useLocalSearchParams: () => ({ id: 'test-id' }) }));
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));
let cache: QueryClient;
beforeEach(() => { jest.useFakeTimers(); jest.clearAllMocks(); cache = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } }); });
afterEach(() => { cleanup(); cache.clear(); act(() => jest.runOnlyPendingTimers()); jest.useRealTimers(); });
function show(detail = false) { render(<QueryClientProvider client={cache}>{detail ? <MissionDetailScreen /> : <MissionListScreen />}</QueryClientProvider>); }
test('loading then empty API result', async () => {
  const request = deferred<MissionDto[]>(); mockApi.missions.mockReturnValue(request.promise); show();
  expect(screen.getByText('Đang tải…')).toBeTruthy();
  await act(async () => { request.resolve([]); }); expect(await screen.findByText('Chưa có Mission')).toBeTruthy();
});
test('network error offers retry and recovers with real query result', async () => {
  mockApi.missions.mockRejectedValueOnce(new ApiError('network', 'offline')).mockResolvedValueOnce([missionFixture]); show();
  expect(await screen.findByText('offline')).toBeTruthy(); fireEvent.press(screen.getByRole('button', { name: 'Thử lại' }));
  expect(await screen.findByText(missionFixture.title)).toBeTruthy();
  fireEvent.press(screen.getByRole('button', { name: `Xem Mission: ${missionFixture.title}` }));
  expect(mockPush).toHaveBeenCalledWith({ pathname: '/missions/[id]', params: { id: missionFixture.id } });
});
test('detail handles absent description without inventing content', async () => {
  mockApi.mission.mockResolvedValue(missionFixture); show(true);
  expect(await screen.findByText('Cộng đồng chưa bổ sung mô tả.')).toBeTruthy();
});
test('detail displays not-found error', async () => {
  mockApi.mission.mockRejectedValue(new ApiError('not-found', 'Không tìm thấy nội dung này.', 404)); show(true);
  expect(await screen.findByText('Không tìm thấy nội dung này.')).toBeTruthy();
});
