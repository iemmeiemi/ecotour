import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { CommunityDetailScreen } from '../community-screen';
import { missionFixture } from '../../../fixtures/testing';
import { ApiError } from '../../../services/api/errors';
import { deferred } from '../../../utils/deferred';
import type { CommunityDto, MissionDto } from '../../../services/api/dto';

const mockApi = { community: jest.fn(), communities: jest.fn(), missions: jest.fn(), collections: jest.fn(), collectionMissions: jest.fn() };
const mockPush = jest.fn();
const mockNavigate = jest.fn();
const community: CommunityDto = { id: missionFixture.communityId, name: 'Huong Phung', slug: 'huong-phung', description: 'The community story.', status: 'PUBLISHED', createdAt: '', updatedAt: '' };
jest.mock('../../../providers/session', () => ({ useRuntime: () => ({ api: mockApi }) }));
jest.mock('expo-router', () => ({ useLocalSearchParams: () => ({ id: 'test-community' }), router: { push: (...args: unknown[]) => mockPush(...args), navigate: (...args: unknown[]) => mockNavigate(...args), canGoBack: () => false } }));

let client: QueryClient;
beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  mockApi.community.mockResolvedValue(community);
  mockApi.communities.mockResolvedValue([community]);
  mockApi.missions.mockResolvedValue([missionFixture]);
  mockApi.collections.mockResolvedValue([]);
  mockApi.collectionMissions.mockResolvedValue([]);
});
afterEach(() => { cleanup(); client.clear(); act(() => jest.runOnlyPendingTimers()); jest.useRealTimers(); });
function show() { render(<QueryClientProvider client={client}><CommunityDetailScreen /></QueryClientProvider>); }

test('populated state links real missions and supports story and travel accordions', async () => {
  show();
  fireEvent.press(await screen.findByRole('button', { name: `View mission: ${missionFixture.title}` }));
  expect(mockPush).toHaveBeenCalledWith({ pathname: '/missions/[id]', params: { id: missionFixture.id } });
  fireEvent.press(screen.getByRole('button', { name: 'Read more' }));
  expect(screen.getByRole('button', { name: 'Read less' })).toBeTruthy();
  fireEvent.press(screen.getByRole('button', { name: 'Best Seasons to Visit' }));
  expect(screen.getByText(/The landscape changes/)).toBeTruthy();
});

test('pending missions never become the empty state until a successful empty response', async () => {
  const request = deferred<MissionDto[]>();
  mockApi.missions.mockReturnValue(request.promise);
  show();
  expect(await screen.findByText('Loading missions...')).toBeTruthy();
  expect(screen.queryByText('No Open Missions at this Time')).toBeNull();
  await act(async () => { request.resolve([]); });
  expect(await screen.findByText('No Open Missions at this Time')).toBeTruthy();
  fireEvent.press(screen.getByRole('button', { name: 'Explore Other Communities' }));
  expect(mockNavigate).toHaveBeenCalledWith({ pathname: '/discover', params: { tab: 'communities' } });
});

test('community failure shows recovery without mock success or fabricated offline storage', async () => {
  mockApi.community.mockRejectedValueOnce(new ApiError('network', 'offline')).mockResolvedValueOnce(community);
  show();
  expect(await screen.findByText('Unable to Load Community Information')).toBeTruthy();
  expect(screen.queryByText('The Story Here')).toBeNull();
  expect(screen.queryByText('Offline draft cached')).toBeNull();
  expect(mockApi.missions).not.toHaveBeenCalled();
  fireEvent.press(screen.getByRole('button', { name: 'Retry' }));
  expect(await screen.findByText('The Story Here')).toBeTruthy();
});

test('mission failure is not advertised as zero missions', async () => {
  mockApi.missions.mockRejectedValue(new ApiError('server', 'server failed'));
  show();
  expect(await screen.findByText('Unable to load missions')).toBeTruthy();
  expect(screen.queryByText('0 Missions')).toBeNull();
  expect(screen.queryByText('No Open Missions at this Time')).toBeNull();
});

test('related collections use API links and an image failure leaves membership unchanged', async () => {
  const collection = { id: 'collection-1', name: 'Coffee route', slug: 'vietnam-coffee-journey', description: null, status: 'PUBLISHED', createdAt: '', updatedAt: '' };
  mockApi.collections.mockResolvedValue([collection]);
  mockApi.collectionMissions.mockResolvedValue([{ collectionId: collection.id, missionId: missionFixture.id, missionStatus: 'PUBLISHED' }]);
  show();
  expect(await screen.findByText(collection.name)).toBeTruthy();
  fireEvent(screen.getByLabelText(collection.name), 'error');
  expect(screen.getByLabelText(`Photo unavailable: ${collection.name}`)).toBeTruthy();
  expect(screen.getByText('1 Collections')).toBeTruthy();
  fireEvent.press(screen.getByRole('button', { name: 'View Itinerary' }));
  expect(mockPush).toHaveBeenCalledWith({ pathname: '/collections/[id]', params: { id: collection.id } });
  await waitFor(() => expect(mockApi.collectionMissions).toHaveBeenCalledWith(collection.id, expect.anything()));
});
