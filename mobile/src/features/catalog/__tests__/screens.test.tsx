import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { MissionListScreen, MissionDetailScreen } from '../screens';
import { experienceFixture, missionFixture } from '../../../fixtures/testing';
import { ApiError } from '../../../services/api/errors';
import { deferred } from '../../../utils/deferred';
import type { MissionDto } from '../../../services/api/dto';

const mockApi = { missions: jest.fn(), mission: jest.fn(), experiences: jest.fn(), collections: jest.fn(), communities: jest.fn(), community: jest.fn(), collectionMissions: jest.fn() };
const mockPush = jest.fn();
jest.mock('../../../providers/session', () => ({ useRuntime: () => ({ api: mockApi }), useSession: () => ({ status: 'guest' }) }));
jest.mock('expo-router', () => ({ router: { push: (...args: unknown[]) => mockPush(...args) }, useLocalSearchParams: () => ({ id: 'test-id' }) }));

let cache: QueryClient;
beforeEach(() => {
  jest.useFakeTimers(); jest.clearAllMocks(); cache = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  mockApi.experiences.mockResolvedValue([]); mockApi.collections.mockResolvedValue([]); mockApi.communities.mockResolvedValue([]);
  mockApi.collectionMissions.mockResolvedValue([]);
});
afterEach(() => { cleanup(); cache.clear(); act(() => jest.runOnlyPendingTimers()); jest.useRealTimers(); });
function show(detail = false) { render(<QueryClientProvider client={cache}>{detail ? <MissionDetailScreen /> : <MissionListScreen />}</QueryClientProvider>); }

test('loading then empty API result', async () => {
  const request = deferred<MissionDto[]>(); mockApi.missions.mockReturnValue(request.promise); show();
  expect(screen.getAllByText('Loading...').length).toBeGreaterThan(0);
  await act(async () => { request.resolve([]); });
  expect(await screen.findByText('No missions found')).toBeTruthy();
});

test('network error offers retry and recovers with real query result', async () => {
  mockApi.missions.mockRejectedValueOnce(new ApiError('network', 'offline')).mockResolvedValueOnce([missionFixture]); show();
  expect(await screen.findByText('Unable to load missions')).toBeTruthy(); fireEvent.press(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByText(missionFixture.title)).toBeTruthy();
  fireEvent.press(screen.getByRole('button', { name: `View mission: ${missionFixture.title}` }));
  expect(mockPush).toHaveBeenCalledWith({ pathname: '/missions/[id]', params: { id: missionFixture.id } });
});

test('detail handles absent description and opens the hosted experience list', async () => {
  mockApi.mission.mockResolvedValue(missionFixture); mockApi.experiences.mockResolvedValue([experienceFixture]); show(true);
  expect(await screen.findByText('The community has not added a mission description yet.')).toBeTruthy();
  fireEvent.press(screen.getByRole('button', { name: 'Join a Local Host' }));
  expect(mockPush).toHaveBeenCalledWith({ pathname: '/missions/[id]/experiences', params: { id: 'test-id' } });
});

test('self-guided instructions do not create a booking and preserve scan after login', async () => {
  mockApi.mission.mockResolvedValue(missionFixture); show(true);
  await screen.findByText(missionFixture.title);
  fireEvent.press(screen.getByRole('button', { name: 'Explore It Yourself' }));
  fireEvent.press(screen.getByRole('button', { name: 'Scan on-site QR' }));
  expect(mockPush).toHaveBeenCalledWith({ pathname: '/login', params: { next: '/scan' } });
});

test('detail displays not-found error', async () => {
  mockApi.mission.mockRejectedValue(new ApiError('not-found', 'Not found.', 404)); show(true);
  expect(await screen.findByText('Not found.')).toBeTruthy();
});

test('view all forwards the current search without replacing Explore in the stack', async () => {
  mockApi.missions.mockResolvedValue([missionFixture]); show();
  await screen.findByText(missionFixture.title);
  fireEvent.changeText(screen.getByLabelText('Search journeys and missions'), 'Coffee');
  fireEvent.press(screen.getByRole('button', { name: 'View all missions to try' }));
  expect(mockPush).toHaveBeenCalledWith({ pathname: '/discover', params: { tab: 'missions', q: 'Coffee', communityId: '' } });
});

test('selected community scopes missions and opens its real detail ID', async () => {
  const community = { id: missionFixture.communityId, name: 'Test community', slug: 'test-community', status: 'PUBLISHED' };
  mockApi.communities.mockResolvedValue([community]);
  mockApi.missions.mockResolvedValue([missionFixture, { ...missionFixture, id: 'unrelated', title: 'Different mission', communityId: 'elsewhere' }]);
  show();
  await screen.findByText('Different mission');
  fireEvent.press(screen.getByRole('button', { name: 'Choose community' }));
  fireEvent.press(await screen.findByRole('button', { name: `Select community: ${community.name}` }));
  expect(screen.queryByText('Different mission')).toBeNull();
  fireEvent.press(screen.getByRole('button', { name: 'View community' }));
  expect(mockPush).toHaveBeenCalledWith({ pathname: '/communities/[id]', params: { id: community.id } });
});

test('compact Explore controls keep their dimensions and search interactions', async () => {
  mockApi.missions.mockResolvedValue([missionFixture]); show();
  await screen.findByText(missionFixture.title);
  expect(screen.getByLabelText('Search journeys and missions')).toHaveStyle({ minHeight: 44, fontSize: 14 });
  expect(screen.getByRole('button', { name: 'Filter by community' })).toHaveStyle({ width: 44, height: 44, minHeight: 44, minWidth: 44 });
  const coffee = screen.getByRole('button', { name: 'Coffee' });
  expect(coffee).toHaveStyle({ minHeight: 34, paddingVertical: 8 });
  expect(coffee.props.hitSlop).toEqual({ top: 5, bottom: 5 });
  fireEvent.press(coffee);
  expect(screen.getByLabelText('Search journeys and missions').props.value).toBe('Coffee');
  expect(screen.getByRole('button', { name: 'Coffee' }).props.accessibilityState.selected).toBe(true);
  fireEvent.press(screen.getByRole('button', { name: 'Clear search' }));
  expect(screen.getByLabelText('Search journeys and missions').props.value).toBe('');
  fireEvent.press(screen.getByRole('button', { name: 'More interests' }));
  expect(screen.getByRole('button', { name: 'Food' })).toBeTruthy();
  fireEvent.press(screen.getByRole('button', { name: 'Fewer interests' }));
  expect(screen.queryByRole('button', { name: 'Food' })).toBeNull();
});

test('compact itinerary is 44 minimum and still opens the real collection', async () => {
  mockApi.missions.mockResolvedValue([]);
  mockApi.collections.mockResolvedValue([{ id: 'collection-real', name: 'Coffee journey', slug: 'vietnam-coffee-journey', description: null, status: 'PUBLISHED' }]);
  show();
  const itinerary = await screen.findByRole('button', { name: 'View Itinerary' });
  expect(itinerary).toHaveStyle({ minHeight: 44, paddingVertical: 14 });
  expect(screen.getByText('View Itinerary')).toHaveStyle({ lineHeight: 16 });
  fireEvent.press(itinerary);
  expect(mockPush).toHaveBeenCalledWith({ pathname: '/collections/[id]', params: { id: 'collection-real' } });
});

test('Communities rail uses published API records and counts without fabricating households', async () => {
  mockApi.missions.mockResolvedValue([missionFixture, { ...missionFixture, id: 'draft-mission', status: 'DRAFT' }]);
  mockApi.communities.mockResolvedValue([{ id: missionFixture.communityId, name: 'API community', slug: 'huong-phung', status: 'PUBLISHED' }, { id: 'private', name: 'Unpublished community', status: 'DRAFT' }]);
  show();
  fireEvent.press(await screen.findByRole('button', { name: 'View community: API community' }));
  expect(mockPush).toHaveBeenCalledWith({ pathname: '/communities/[id]', params: { id: missionFixture.communityId } });
  expect(await screen.findByText('1 mission')).toBeTruthy();
  expect(screen.queryByText('Unpublished community')).toBeNull();
  expect(screen.queryByText(/Families/)).toBeNull();
  fireEvent.changeText(screen.getByLabelText('Search journeys and missions'), 'Coffee');
  fireEvent.press(screen.getByRole('button', { name: 'View all communities' }));
  expect(mockPush).toHaveBeenLastCalledWith({ pathname: '/discover', params: { tab: 'communities', q: '', communityId: '' } });
});

test('community errors stay independent from journeys and retry the real request', async () => {
  mockApi.missions.mockResolvedValue([]);
  mockApi.communities.mockRejectedValueOnce(new ApiError('network', 'offline')).mockResolvedValue([]);
  show();
  expect(await screen.findByText('Unable to load communities')).toBeTruthy();
  expect(screen.getByText('No journeys found')).toBeTruthy();
  expect(screen.queryByText('No communities available')).toBeNull();
  fireEvent.press(screen.getByRole('button', { name: 'Try again' }));
  await waitFor(() => expect(screen.getByText('No communities available')).toBeTruthy());
});
