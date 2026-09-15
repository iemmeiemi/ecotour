import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { ScannerScreen } from '../scanner-screen';
import { scanFixture } from '../../../fixtures/testing';
import { ApiError } from '../../../services/api/errors';

const mockScan = jest.fn();
const mockPush = jest.fn();
const mockPermission = jest.fn(async () => ({ granted: false, canAskAgain: false }));
jest.mock('../../../providers/session', () => ({
  useRuntime: () => ({ api: { scan: (...args: unknown[]) => mockScan(...args) } }),
  useSession: () => ({ session: { getToken: () => 'signed-in-token' } }),
}));
jest.mock('expo-router', () => ({ useFocusEffect: () => undefined, useLocalSearchParams: () => ({}), router: { push: (...args: unknown[]) => mockPush(...args) } }));
jest.mock('expo-camera', () => ({ CameraView: () => null, useCameraPermissions: () => [{ granted: false, canAskAgain: true }, mockPermission] }));
jest.mock('expo-crypto', () => ({ randomUUID: () => 'fixed-attempt-id' }));

let cache: QueryClient;
beforeEach(() => { jest.clearAllMocks(); cache = new QueryClient({ defaultOptions: { mutations: { retry: false, gcTime: Infinity } } }); render(<QueryClientProvider client={cache}><ScannerScreen /></QueryClientProvider>); });
afterEach(() => cache.clear());

test('does not request camera until user asks', async () => {
  expect(mockPermission).not.toHaveBeenCalled();
  fireEvent.press(screen.getByRole('button', { name: 'Open camera' }));
  expect(mockPermission).toHaveBeenCalledTimes(1);
  expect(await screen.findByText('Camera permission required')).toBeTruthy();
});

test('invalid input is rejected without API calls', () => {
  fireEvent.changeText(screen.getByLabelText('Station code or EcoTour link'), 'https://evil.example/admin');
  fireEvent.press(screen.getByRole('button', { name: 'Verify code' }));
  expect(screen.getByText('Not a valid EcoTour QR code.')).toBeTruthy(); expect(mockScan).not.toHaveBeenCalled();
});

test('manual retry uses same idempotency key and signed-in identity; SUCCESS is not completion', async () => {
  mockScan.mockRejectedValueOnce(new ApiError('timeout', 'timeout')).mockResolvedValueOnce(scanFixture);
  fireEvent.changeText(screen.getByLabelText('Station code or EcoTour link'), `https://example.test/scan?t=${'a'.repeat(32)}`);
  fireEvent.press(screen.getByRole('button', { name: 'Verify code' }));
  expect(await screen.findByText('Verification not confirmed')).toBeTruthy();
  expect(mockScan).toHaveBeenCalledTimes(1);
  fireEvent.press(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByText('QR code accepted')).toBeTruthy();
  expect(mockScan).toHaveBeenNthCalledWith(1, 'signed-in-token', { token: 'a'.repeat(32), idempotencyKey: 'fixed-attempt-id' });
  expect(mockScan.mock.calls[1]).toEqual(mockScan.mock.calls[0]);
  expect(screen.getByText('Scanning alone does not complete the Mission.')).toBeTruthy();
});

test('recorded verification opens validation, never the completed screen', async () => {
  mockScan.mockResolvedValue({ ...scanFixture, verificationRecorded: true, verificationId: 'v1', participationId: 'p1' });
  fireEvent.changeText(screen.getByLabelText('Station code or EcoTour link'), 'a'.repeat(32));
  fireEvent.press(screen.getByRole('button', { name: 'Verify code' }));
  await screen.findByText('QR code accepted');
  expect(mockPush).toHaveBeenCalledWith({ pathname: '/verification/[id]', params: { id: 'v1' } });
});
