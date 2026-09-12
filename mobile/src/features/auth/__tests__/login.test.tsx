import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { LoginScreen } from '../login-screen';
import { ApiError } from '../../../services/api/errors';
import { deferred } from '../../../utils/deferred';
const mockLogin = jest.fn();
const mockReplace = jest.fn();
jest.mock('../../../providers/session', () => ({ useSession: () => ({ session: { login: (...args: unknown[]) => mockLogin(...args) } }) }));
jest.mock('expo-router', () => ({ router: { replace: (...args: unknown[]) => mockReplace(...args) } }));
let cache: QueryClient;
beforeEach(() => { jest.clearAllMocks(); cache = new QueryClient({ defaultOptions: { mutations: { retry: false, gcTime: Infinity } } }); render(<QueryClientProvider client={cache}><LoginScreen /></QueryClientProvider>); });
afterEach(() => cache.clear());
test('invalid form shows validation without submitting credentials', () => {
  fireEvent.press(screen.getByRole('button', { name: 'Đăng nhập' }));
  expect(screen.getByText('Nhập địa chỉ email hợp lệ.')).toBeTruthy();
  expect(screen.getByText('Nhập mật khẩu.')).toBeTruthy();
  expect(mockLogin).not.toHaveBeenCalled();
});
function fill() { fireEvent.changeText(screen.getByLabelText('Email'), 'traveler@example.test'); fireEvent.changeText(screen.getByLabelText('Mật khẩu'), 'test-password'); }
test('incorrect credentials remain on login screen', async () => {
  mockLogin.mockRejectedValue(new ApiError('unauthorized', 'unauthorized', 401)); fill();
  fireEvent.press(screen.getByRole('button', { name: 'Đăng nhập' }));
  expect(await screen.findByText('Email hoặc mật khẩu không đúng.')).toBeTruthy(); expect(mockReplace).not.toHaveBeenCalled();
});
test('successful login navigates to account after backend validation', async () => {
  const pending = deferred<boolean>(); mockLogin.mockReturnValue(pending.promise); fill();
  fireEvent.press(screen.getByRole('button', { name: 'Đăng nhập' }));
  await act(async () => pending.resolve(true));
  expect(mockReplace).toHaveBeenCalledWith('/account'); expect(screen.getByLabelText('Mật khẩu').props.value).toBe('');
});
