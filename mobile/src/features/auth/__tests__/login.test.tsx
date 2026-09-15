import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { LoginScreen } from '../login-screen';
import { ApiError } from '../../../services/api/errors';
import { deferred } from '../../../utils/deferred';
const mockLogin = jest.fn();
const mockGoogleLogin = jest.fn();
const mockGetGoogleToken = jest.fn();
const mockReplace = jest.fn();
jest.mock('../../../providers/session', () => ({ useSession: () => ({ session: {
  login: (...args: unknown[]) => mockLogin(...args), loginWithGoogle: (...args: unknown[]) => mockGoogleLogin(...args),
} }) }));
jest.mock('../google-signin', () => ({
  isGoogleSignInAvailable: () => true,
  requestGoogleIdToken: () => mockGetGoogleToken(),
  GoogleLoginButton: ({ onPress, disabled }: { onPress: () => void; disabled: boolean }) => {
    const { Button } = jest.requireActual('../../../components/ui');
    return <Button title="Continue with Google" onPress={onPress} disabled={disabled} />;
  },
}));
jest.mock('expo-router', () => ({ router: { replace: (...args: unknown[]) => mockReplace(...args) }, useLocalSearchParams: () => ({}) }));
let cache: QueryClient;
beforeEach(() => { jest.clearAllMocks(); cache = new QueryClient({ defaultOptions: { mutations: { retry: false, gcTime: Infinity } } }); render(<QueryClientProvider client={cache}><LoginScreen /></QueryClientProvider>); });
afterEach(() => cache.clear());
test('invalid form shows validation without submitting credentials', () => {
  fireEvent.press(screen.getByRole('button', { name: 'Log in' }));
  expect(screen.getByText('Enter a valid email address.')).toBeTruthy();
  expect(screen.getByText('Enter your password.')).toBeTruthy();
  expect(mockLogin).not.toHaveBeenCalled();
});
function fill() { fireEvent.changeText(screen.getByLabelText('Email address'), 'traveler@example.test'); fireEvent.changeText(screen.getByLabelText('Password'), 'test-password'); }
test('incorrect credentials remain on login screen', async () => {
  mockLogin.mockRejectedValue(new ApiError('unauthorized', 'unauthorized', 401)); fill();
  fireEvent.press(screen.getByRole('button', { name: 'Log in' }));
  expect(await screen.findByText('Incorrect email or password.')).toBeTruthy(); expect(mockReplace).not.toHaveBeenCalled();
});
test('successful login navigates to account after backend validation', async () => {
  const pending = deferred<boolean>(); mockLogin.mockReturnValue(pending.promise); fill();
  fireEvent.press(screen.getByRole('button', { name: 'Log in' }));
  await act(async () => pending.resolve(true));
  expect(mockReplace).toHaveBeenCalledWith('/account'); expect(screen.getByLabelText('Password').props.value).toBe('');
});

test('Google login needs no password, blocks duplicate presses, and waits for backend validation', async () => {
  const pending = deferred<boolean>(); mockGoogleLogin.mockReturnValue(pending.promise);
  fireEvent.press(screen.getByRole('button', { name: 'Continue with Google' }));
  fireEvent.press(screen.getByRole('button', { name: 'Continue with Google' }));
  await act(async () => {});
  expect(mockGoogleLogin).toHaveBeenCalledTimes(1); expect(mockLogin).not.toHaveBeenCalled();
  expect(mockReplace).not.toHaveBeenCalled();
  await act(async () => pending.resolve(true));
  expect(mockReplace).toHaveBeenCalledWith('/account');
});

test('Google cancellation stays on login screen without displaying an error', async () => {
  mockGoogleLogin.mockResolvedValue(false);
  fireEvent.press(screen.getByRole('button', { name: 'Continue with Google' }));
  await act(async () => {});
  expect(mockReplace).not.toHaveBeenCalled(); expect(screen.queryByText('Unable to sign in')).toBeNull();
});

test('Google token rejection is not reported as an incorrect email or password', async () => {
  mockGoogleLogin.mockRejectedValue(new ApiError('unauthorized', 'invalid Google token', 401));
  fireEvent.press(screen.getByRole('button', { name: 'Continue with Google' }));
  expect(await screen.findByText('Unable to verify Google sign-in. Please try again.')).toBeTruthy();
  expect(mockReplace).not.toHaveBeenCalled();
});
