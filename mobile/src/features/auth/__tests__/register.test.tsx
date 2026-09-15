import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { RegisterScreen } from '../register-screen';
import { registrationFixture } from '../../../fixtures/testing';
import { ApiError } from '../../../services/api/errors';
import { deferred } from '../../../utils/deferred';
const mockRegister = jest.fn();
const mockGoogle = jest.fn();
const mockReplace = jest.fn();
jest.mock('../../../providers/session', () => ({ useSession: () => ({ session: { register: (...args: unknown[]) => mockRegister(...args), loginWithGoogle: (...args: unknown[]) => mockGoogle(...args) } }) }));
jest.mock('../google-signin', () => ({ isGoogleSignInAvailable: () => true, requestGoogleIdToken: jest.fn() }));
jest.mock('expo-router', () => ({ router: { replace: (...args: unknown[]) => mockReplace(...args) }, useLocalSearchParams: () => ({}) }));
let cache: QueryClient;
beforeEach(() => { jest.clearAllMocks(); cache = new QueryClient({ defaultOptions: { mutations: { retry: false, gcTime: Infinity } } }); render(<QueryClientProvider client={cache}><RegisterScreen /></QueryClientProvider>); });
afterEach(() => cache.clear());
function fill() {
  fireEvent.changeText(screen.getByLabelText('Full Legal Name'), registrationFixture.displayName);
  fireEvent.changeText(screen.getByLabelText('Email Address'), registrationFixture.email);
  fireEvent.changeText(screen.getByLabelText('Password'), registrationFixture.password);
  fireEvent.changeText(screen.getByLabelText('Confirm Password'), registrationFixture.password);
  fireEvent.press(screen.getByRole('checkbox'));
}
test('starts empty and validates missing fields without creating an account', () => {
  expect(screen.getByLabelText('Email Address').props.value).toBe('');
  expect(screen.queryByText('An account with this email address already exists.')).toBeNull();
  fireEvent.press(screen.getByRole('button', { name: 'Create account' }));
  expect(screen.getByText('Enter your full name.')).toBeTruthy();
  expect(mockRegister).not.toHaveBeenCalled();
});
test('confirmation and consent are required; password visibility is independent', () => {
  fill(); fireEvent.changeText(screen.getByLabelText('Confirm Password'), 'different'); fireEvent.press(screen.getByRole('checkbox'));
  fireEvent.press(screen.getByRole('button', { name: 'Show password' }));
  expect(screen.getByLabelText('Password').props.secureTextEntry).toBe(false);
  expect(screen.getByLabelText('Confirm Password').props.secureTextEntry).toBe(true);
  fireEvent.press(screen.getByRole('button', { name: 'Create account' }));
  expect(screen.getByText('Your passwords must match.')).toBeTruthy();
  expect(screen.getByText('Please accept the terms before creating an account.')).toBeTruthy();
  expect(mockRegister).not.toHaveBeenCalled();
});
test('one submission sends only the contract fields and waits for verified success', async () => {
  const pending = deferred<boolean>(); mockRegister.mockReturnValue(pending.promise); fill();
  fireEvent.press(screen.getByRole('button', { name: 'Create account' }));
  fireEvent.press(screen.getByRole('button', { name: 'Create account' }));
  await act(async () => {});
  expect(mockRegister).toHaveBeenCalledTimes(1); expect(mockRegister).toHaveBeenCalledWith(registrationFixture);
  expect(mockReplace).not.toHaveBeenCalled();
  await act(async () => pending.resolve(true));
  expect(mockReplace).toHaveBeenCalledWith('/onboarding');
  expect(screen.getByLabelText('Password').props.value).toBe('');
});
test('email_taken displays login recovery while retaining form selections', async () => {
  mockRegister.mockRejectedValue(new ApiError('http', 'Duplicate', 409, 'email_taken')); fill();
  fireEvent.press(screen.getByRole('button', { name: 'Create account' }));
  expect(await screen.findByText('An account with this email address already exists.')).toBeTruthy();
  expect(screen.getByLabelText('Email Address').props.value).toBe(registrationFixture.email);
  fireEvent.press(screen.getByText('Log in instead')); expect(mockReplace).toHaveBeenCalledWith('/login');
});
test('network failure is retryable and never becomes a mock success', async () => {
  mockRegister.mockRejectedValue(new ApiError('network', 'Connection failed.')); fill();
  fireEvent.press(screen.getByRole('button', { name: 'Create account' }));
  expect(await screen.findByText('Connection failed.')).toBeTruthy(); expect(mockReplace).not.toHaveBeenCalled();
  mockRegister.mockResolvedValue(true); fireEvent.press(screen.getByRole('button', { name: 'Create account' }));
  await act(async () => {}); expect(mockReplace).toHaveBeenCalledWith('/onboarding');
});
test('Google cancellation does not submit the email form or navigate', async () => {
  mockGoogle.mockResolvedValue(false); fireEvent.press(screen.getByRole('button', { name: 'Sign up with Google' }));
  await act(async () => {}); expect(mockRegister).not.toHaveBeenCalled(); expect(mockReplace).not.toHaveBeenCalled();
});
