import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import { JournalScreen } from '../journal-screen';
import { ProfileScreen } from '../profile-screen';
import { createMockTravelerContent } from '../data/mock-content';
import { createTravelerRepository } from '../data/api-repository';
import { userFixture, bookingFixture, occurrenceFixture, experienceFixture, missionFixture } from '../../../fixtures/testing';
import { PreferencesProvider } from '../../../providers/preferences';
import { defaultPreferences } from '../../../storage/preferences';

const mockMe = jest.fn();
const mockLogout = jest.fn();
const mockNavigate = jest.fn();
const mockPush = jest.fn();
const mockApi = { me: jest.fn(), bookings: jest.fn(), participations: jest.fn(), occurrence: jest.fn(), experience: jest.fn(), startParticipation: jest.fn(), collections: jest.fn(), collectionMissions: jest.fn() };
let mockContentMode: 'mock' | 'none' = 'mock';
jest.mock('../../../config/discovery-content', () => ({ get discoveryContentMode() { return mockContentMode; } }));
const mockRepository = createTravelerRepository({ me: (...args) => mockMe(...args) }, createMockTravelerContent());
jest.mock('../../../providers/session', () => ({
  useRuntime: () => ({ traveler: mockRepository, api: mockApi }),
  useSession: () => ({ status: 'authenticated', session: { getToken: () => 'test-token', logout: () => mockLogout() } }),
}));
jest.mock('expo-router', () => ({ router: { navigate: (...args: unknown[]) => mockNavigate(...args), push: (...args: unknown[]) => mockPush(...args), replace: jest.fn() } }));
let cache: QueryClient;
beforeEach(() => {
  jest.clearAllMocks(); mockContentMode = 'mock'; mockMe.mockResolvedValue(userFixture);
  mockApi.me.mockResolvedValue(userFixture); mockApi.bookings.mockResolvedValue([]); mockApi.participations.mockResolvedValue([]);
  mockApi.occurrence.mockResolvedValue(occurrenceFixture); mockApi.experience.mockResolvedValue(experienceFixture);
  mockApi.collections.mockResolvedValue([{ id: 'real-collection', name: 'Vietnam Coffee Journey', slug: 'vietnam-coffee-journey', status: 'PUBLISHED', description: 'API collection description' }]);
  mockApi.collectionMissions.mockResolvedValue([]);
  cache = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { retry: false, gcTime: Infinity } } });
});
afterEach(() => { cleanup(); cache.clear(); });

test('Journal opens scanner with the real booking context, not a sample code', async () => {
  const participation = { id: 'participation-test', userId: userFixture.id, bookingId: bookingFixture.id, missionId: missionFixture.id, status: 'STARTED', participationType: 'HOSTED' };
  mockApi.bookings.mockResolvedValue([bookingFixture]); mockApi.participations.mockResolvedValue([participation]);
  render(<QueryClientProvider client={cache}><JournalScreen /></QueryClientProvider>);
  await screen.findByText(experienceFixture.title);
  fireEvent.press(screen.getByRole('button', { name: 'Verification' }));
  await waitFor(() => expect(mockPush).toHaveBeenCalledWith({ pathname: '/scan', params: { missionId: missionFixture.id, bookingId: bookingFixture.id } }));
  expect(mockApi.startParticipation).not.toHaveBeenCalled();
});

test('Journal uses unique completed missions from API and reopens the saved completion', async () => {
  mockApi.bookings.mockResolvedValue([bookingFixture]);
  mockApi.participations.mockResolvedValue([{ id: 'completed-test', userId: userFixture.id, bookingId: bookingFixture.id, missionId: missionFixture.id, status: 'COMPLETED', participationType: 'HOSTED' }]);
  mockApi.collectionMissions.mockResolvedValue([{ collectionId: 'real-collection', missionId: missionFixture.id, missionTitle: missionFixture.title, missionSlug: missionFixture.slug, missionStatus: 'PUBLISHED', sortOrder: 1 }]);
  render(<QueryClientProvider client={cache}><JournalScreen /></QueryClientProvider>);
  await screen.findByText('100%');
  fireEvent.press(await screen.findByRole('button', { name: 'View completion' }));
  await waitFor(() => expect(mockPush).toHaveBeenCalledWith({ pathname: '/participations/[id]/completed', params: { id: 'completed-test' } }));
  expect(mockApi.startParticipation).not.toHaveBeenCalled();
});

test('journal uses real identity and collections, labels sample content and opens itinerary', async () => {
  render(<QueryClientProvider client={cache}><JournalScreen /></QueryClientProvider>);
  expect(await screen.findByText(`Welcome to your Journal, ${userFixture.displayName}!`)).toBeTruthy();
  expect(screen.getAllByText('Mock data').length).toBeGreaterThan(0);
  expect(await screen.findByText('Vietnam Coffee Journey')).toBeTruthy();
  fireEvent.press(screen.getByRole('button', { name: 'View Itinerary' }));
  expect(mockPush).toHaveBeenCalledWith({ pathname: '/collections/[id]', params: { id: 'real-collection' } });
  fireEvent.press(screen.getByRole('button', { name: 'Explore Now' }));
  expect(mockNavigate).toHaveBeenCalledWith('/explore');
  fireEvent.press(screen.getByRole('tab', { name: 'Profile' }));
  expect(mockNavigate).toHaveBeenCalledWith('/account');
});

test('profile confirms role through API and saves accessible device preferences', async () => {
  const store = { read: jest.fn().mockResolvedValue(defaultPreferences), write: jest.fn().mockResolvedValue(undefined) };
  render(<QueryClientProvider client={cache}><PreferencesProvider store={store}><ProfileScreen /></PreferencesProvider></QueryClientProvider>);
  expect(await screen.findByText(userFixture.email)).toBeTruthy();
  expect(screen.getByText('Account role: TRAVELER')).toBeTruthy();
  expect(screen.getByText('Workspace switching is not available yet.')).toBeTruthy();
  const currency = screen.getByRole('radio', { name: 'USD ($)' });
  fireEvent.press(currency);
  await waitFor(() => expect(store.write).toHaveBeenCalledWith({ language: 'en', currency: 'USD' }));
  await waitFor(() => expect(screen.getByRole('radio', { name: 'USD ($)' }).props.accessibilityState.checked).toBe(true));
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  fireEvent.press(screen.getByRole('button', { name: 'Edit Profile' }));
  expect(alert).toHaveBeenCalledWith('Edit Profile', 'This screen is not available yet.');
  alert.mockRestore();
});

test('a failed profile request never presents a made-up account role', async () => {
  mockMe.mockRejectedValue(new Error('Offline'));
  render(<QueryClientProvider client={cache}><ProfileScreen /></QueryClientProvider>);
  expect(await screen.findByText('Unable to load profile')).toBeTruthy();
  expect(screen.queryByText('Role confirmed by your account')).toBeNull();
});

test('mock-off hides sample journal and weather without hiding real recommendations', async () => {
  mockContentMode = 'none';
  render(<QueryClientProvider client={cache}><JournalScreen /></QueryClientProvider>);
  expect(await screen.findByText('Journal entries are not available yet')).toBeTruthy();
  expect(await screen.findByText('Vietnam Coffee Journey')).toBeTruthy();
  expect(screen.queryByText('Mock data')).toBeNull();
  expect(screen.queryByText(/Sunny/)).toBeNull();
});
