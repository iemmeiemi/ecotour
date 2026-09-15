import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { requestGoogleIdToken } from '../google-signin.android';

jest.mock('@react-native-google-signin/google-signin', () => ({
  GoogleSignin: { configure: jest.fn(), hasPlayServices: jest.fn(), hasPreviousSignIn: jest.fn(), signOut: jest.fn(), signIn: jest.fn() },
  GoogleSigninButton: { Size: { Wide: 1 }, Color: { Light: 'light' } },
  isErrorWithCode: (error: unknown) => typeof error === 'object' && error !== null && 'code' in error,
  statusCodes: { SIGN_IN_CANCELLED: '12501', IN_PROGRESS: 'IN_PROGRESS', PLAY_SERVICES_NOT_AVAILABLE: 'PLAY_SERVICES_NOT_AVAILABLE' },
}));
const google = jest.mocked(GoogleSignin);
const originalClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
beforeEach(() => {
  jest.clearAllMocks();
  process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID = 'web-client.apps.googleusercontent.com';
  google.hasPlayServices.mockResolvedValue(true);
  google.hasPreviousSignIn.mockReturnValue(false);
});
afterAll(() => {
  if (originalClientId === undefined) delete process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
  else process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID = originalClientId;
});

test('requests an ID token for the existing web client and lets a previous user choose again', async () => {
  google.hasPreviousSignIn.mockReturnValue(true);
  google.signIn.mockResolvedValue({ type: 'success', data: { idToken: 'google-id-token' } } as Awaited<ReturnType<typeof GoogleSignin.signIn>>);
  await expect(requestGoogleIdToken()).resolves.toBe('google-id-token');
  expect(google.configure).toHaveBeenCalledWith({ webClientId: 'web-client.apps.googleusercontent.com', offlineAccess: false });
  expect(google.signOut).toHaveBeenCalledTimes(1);
  expect(google.hasPlayServices).toHaveBeenCalledWith({ showPlayServicesUpdateDialog: true });
});
test('both native cancellation responses are treated as cancellation', async () => {
  google.signIn.mockResolvedValueOnce({ type: 'cancelled', data: null });
  await expect(requestGoogleIdToken()).resolves.toBeNull();
  google.signIn.mockRejectedValueOnce({ code: '12501' });
  await expect(requestGoogleIdToken()).resolves.toBeNull();
});
test('missing ID token never reaches backend authentication', async () => {
  google.signIn.mockResolvedValue({ type: 'success', data: { idToken: null } } as Awaited<ReturnType<typeof GoogleSignin.signIn>>);
  await expect(requestGoogleIdToken()).rejects.toMatchObject({ kind: 'unauthorized' });
});
test('unavailable Play Services returns an actionable message without opening sign-in', async () => {
  google.hasPlayServices.mockRejectedValueOnce({ code: 'PLAY_SERVICES_NOT_AVAILABLE' });
  await expect(requestGoogleIdToken()).rejects.toThrow('Vui lòng cập nhật Google Play Services');
  expect(google.signIn).not.toHaveBeenCalled();
});
test('missing configuration is rejected before opening native UI', async () => {
  delete process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
  await expect(requestGoogleIdToken()).rejects.toMatchObject({ kind: 'configuration' });
  expect(google.hasPlayServices).not.toHaveBeenCalled();
});
