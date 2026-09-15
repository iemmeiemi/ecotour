import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { MissionCompletedScreen, VerificationScreen } from '../verification-screens';
import { bookingFixture, missionFixture, userFixture } from '../../../fixtures/testing';
import { decodeParticipation, decodeVerification, type ParticipationDto, type VerificationDto } from '../../../services/api/dto';
import { ApiError } from '../../../services/api/errors';

const mockReplace = jest.fn();
const mockPush = jest.fn();
let mockParams = { id: 'verification-1' };
const mockApi = { me: jest.fn(), verification: jest.fn(), participation: jest.fn(), mission: jest.fn(), verifications: jest.fn(), completeWithQr: jest.fn() };
jest.mock('../../../providers/session', () => ({ useRuntime: () => ({ api: mockApi }), useSession: () => ({ status: 'authenticated', session: { getToken: () => 'test-token' } }) }));
jest.mock('expo-router', () => ({ useLocalSearchParams: () => mockParams, router: { replace: (...args: unknown[]) => mockReplace(...args), push: (...args: unknown[]) => mockPush(...args), canGoBack: () => false } }));
const participation: ParticipationDto = { id: 'participation-1', userId: userFixture.id, missionId: missionFixture.id, bookingId: bookingFixture.id, participationType: 'HOSTED', status: 'STARTED', startedAt: '2026-09-16T01:00:00Z', completedAt: null, createdAt: '2026-09-16T01:00:00Z', updatedAt: '2026-09-16T01:00:00Z' };
const verification: VerificationDto = { id: 'verification-1', participationId: participation.id, verificationType: 'QR_CODE', status: 'VERIFIED', evidenceRef: 'a'.repeat(32), verifiedAt: '2026-09-16T01:01:00Z' };
const completed: ParticipationDto = { ...participation, status: 'COMPLETED', completedAt: '2026-09-16T01:02:00Z' };
let cache: QueryClient;
beforeEach(() => {
  jest.clearAllMocks(); mockParams = { id: verification.id };
  cache = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { retry: false, gcTime: Infinity } } });
  mockApi.me.mockResolvedValue(userFixture); mockApi.verification.mockResolvedValue(verification); mockApi.participation.mockResolvedValue(participation);
  mockApi.mission.mockResolvedValue(missionFixture); mockApi.verifications.mockResolvedValue([verification]); mockApi.completeWithQr.mockResolvedValue(completed);
});
afterEach(() => { cleanup(); cache.clear(); });
function show(element = <VerificationScreen />) { return render(<QueryClientProvider client={cache}>{element}</QueryClientProvider>); }

test('validation alone never completes; Continue is single-flight and invalidates Journal', async () => {
  let finish!: (value: ParticipationDto) => void;
  mockApi.completeWithQr.mockImplementation(() => new Promise(resolve => { finish = resolve; }));
  const invalidate = jest.spyOn(cache, 'invalidateQueries');
  show(); await screen.findByText('Station Code Validated');
  expect(mockApi.completeWithQr).not.toHaveBeenCalled();
  const button = screen.getByRole('button', { name: 'Continue' });
  fireEvent.press(button); fireEvent.press(button);
  await waitFor(() => expect(mockApi.completeWithQr).toHaveBeenCalledTimes(1));
  expect(mockReplace).not.toHaveBeenCalled();
  await act(async () => finish(completed));
  await waitFor(() => expect(mockReplace).toHaveBeenCalledWith({ pathname: '/participations/[id]/completed', params: { id: participation.id } }));
  expect(invalidate).toHaveBeenCalledWith({ queryKey: ['private'] });
});

test.each(['network', 'http'] as const)('%s during Continue never shows completion', async kind => {
  mockApi.completeWithQr.mockRejectedValue(new ApiError(kind, 'Not confirmed', kind === 'http' ? 409 : undefined));
  show(); await screen.findByText('Station Code Validated');
  fireEvent.press(screen.getByRole('button', { name: 'Continue' }));
  await screen.findByText('Completion not confirmed');
  expect(mockReplace).not.toHaveBeenCalled();
});

test('reopening completed screen reads backend without resubmission', async () => {
  mockParams = { id: participation.id }; mockApi.participation.mockResolvedValue(completed);
  show(<MissionCompletedScreen />);
  await screen.findByText("You've Completed the Mission!");
  expect(await screen.findByText('Verified via QR Code')).toBeTruthy();
  expect(mockApi.completeWithQr).not.toHaveBeenCalled();
  fireEvent.press(screen.getByRole('button', { name: 'View My History' }));
  expect(mockReplace).toHaveBeenCalledWith('/');
});

test('opening success route cannot turn STARTED into completed', async () => {
  mockParams = { id: participation.id }; show(<MissionCompletedScreen />);
  await screen.findByText('Mission is not completed');
  expect(screen.queryByText("You've Completed the Mission!")).toBeNull();
  expect(mockApi.completeWithQr).not.toHaveBeenCalled();
});

test('foreign participation is rejected before displaying verification', async () => {
  mockApi.participation.mockResolvedValue({ ...participation, userId: 'someone-else' });
  show(); await screen.findByText('Unable to load verification');
  expect(screen.queryByText('Station Code Validated')).toBeNull();
  expect(mockApi.completeWithQr).not.toHaveBeenCalled();
});

test('API mapping preserves recorded status and rejects unsupported status', () => {
  expect(decodeParticipation(participation).completedAt).toBeNull();
  expect(decodeParticipation({ ...participation, status: 'IN_PROGRESS' }).status).toBe('IN_PROGRESS');
  expect(decodeVerification(verification).verifiedAt).toBe(verification.verifiedAt);
  expect(() => decodeParticipation({ ...participation, status: 'VERIFIED' })).toThrow();
});
