import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { ScannerScreen } from '../scanner-screen';
import { scanFixture } from '../../../fixtures/testing';
import { ApiError } from '../../../services/api/errors';
const mockScan = jest.fn();
const mockPermission = jest.fn(async () => ({ granted: false, canAskAgain: false }));
jest.mock('../../../providers/session', () => ({
  useRuntime: () => ({ api: { scan: (...args: unknown[]) => mockScan(...args) } }),
  useSession: () => ({ session: { getToken: () => 'signed-in-token' } }),
}));
jest.mock('expo-router', () => ({ useFocusEffect: () => undefined }));
jest.mock('expo-camera', () => ({ CameraView: () => null, useCameraPermissions: () => [{ granted: false, canAskAgain: true }, mockPermission] }));
jest.mock('expo-crypto', () => ({ randomUUID: () => 'fixed-attempt-id' }));
let cache: QueryClient;
beforeEach(() => { jest.clearAllMocks(); cache = new QueryClient({ defaultOptions: { mutations: { retry: false, gcTime: Infinity } } }); render(<QueryClientProvider client={cache}><ScannerScreen /></QueryClientProvider>); });
afterEach(() => cache.clear());
test('does not request camera until user asks', async () => {
  expect(mockPermission).not.toHaveBeenCalled();
  fireEvent.press(screen.getByRole('button', { name: 'Mở camera' }));
  expect(mockPermission).toHaveBeenCalledTimes(1);
  expect(await screen.findByText('Chưa có quyền camera')).toBeTruthy();
});
test('invalid input is rejected without API calls', () => {
  fireEvent.changeText(screen.getByLabelText('Mã QR hoặc liên kết EcoTour'), 'https://evil.example/admin');
  fireEvent.press(screen.getByRole('button', { name: 'Kiểm tra mã' }));
  expect(screen.getByText('Không phải mã QR EcoTour hợp lệ.')).toBeTruthy(); expect(mockScan).not.toHaveBeenCalled();
});
test('manual retry uses same idempotency key and signed-in identity; SUCCESS is not completion', async () => {
  mockScan.mockRejectedValueOnce(new ApiError('timeout', 'timeout')).mockResolvedValueOnce(scanFixture);
  fireEvent.changeText(screen.getByLabelText('Mã QR hoặc liên kết EcoTour'), `https://example.test/scan?t=${'a'.repeat(32)}`);
  fireEvent.press(screen.getByRole('button', { name: 'Kiểm tra mã' }));
  expect(await screen.findByText('Chưa nhận được xác nhận')).toBeTruthy();
  expect(mockScan).toHaveBeenCalledTimes(1);
  fireEvent.press(screen.getByRole('button', { name: 'Thử lại' }));
  expect(await screen.findByText('Mã QR hợp lệ')).toBeTruthy();
  expect(mockScan).toHaveBeenNthCalledWith(1, 'signed-in-token', { token: 'a'.repeat(32), idempotencyKey: 'fixed-attempt-id' });
  expect(mockScan.mock.calls[1]).toEqual(mockScan.mock.calls[0]);
  expect(screen.getByText('Lượt quét này không làm thay đổi trạng thái hoàn thành Mission.')).toBeTruthy();
});
