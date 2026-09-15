import { GoogleSignin, GoogleSigninButton, isErrorWithCode, statusCodes } from '@react-native-google-signin/google-signin';
import { ApiError } from '../../services/api/errors';

export const isGoogleSignInAvailable = () => Boolean(process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID?.trim());
let configured = false;

export async function requestGoogleIdToken(): Promise<string | null> {
  const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID?.trim();
  if (!webClientId) throw new ApiError('configuration', 'Đăng nhập Google chưa được cấu hình.');
  try {
    if (!configured) {
      GoogleSignin.configure({ webClientId, offlineAccess: false });
      configured = true;
    }
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    // Always allow account selection, including after logging out of EcoTour.
    if (GoogleSignin.hasPreviousSignIn()) await GoogleSignin.signOut();
    const response = await GoogleSignin.signIn();
    if (response.type === 'cancelled') return null;
    if (!response.data.idToken) throw new ApiError('unauthorized', 'Google chưa cấp thông tin đăng nhập. Vui lòng thử lại.');
    return response.data.idToken;
  } catch (error) {
    // Diagnostic codes only: never log Google credentials or profile data.
    if (__DEV__) console.info('Google sign-in error code:', isErrorWithCode(error) ? error.code : error instanceof Error ? error.name : 'unknown');
    if (isErrorWithCode(error)) {
      if (error.code === statusCodes.SIGN_IN_CANCELLED) return null;
      if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        throw new ApiError('configuration', 'Vui lòng cập nhật Google Play Services để đăng nhập.');
      }
      if (error.code === statusCodes.IN_PROGRESS) {
        throw new ApiError('validation', 'Đang xử lý đăng nhập Google. Vui lòng chờ.');
      }
      if (error.code === '10' || error.code === 'DEVELOPER_ERROR') {
        throw new ApiError('configuration', 'Cấu hình đăng nhập Google chưa hợp lệ. Vui lòng liên hệ hỗ trợ.');
      }
    }
    if (error instanceof ApiError) throw error;
    throw new ApiError('network', 'Không thể đăng nhập Google. Hãy kiểm tra kết nối mạng và thử lại.');
  }
}

export function GoogleLoginButton({ onPress, disabled }: { onPress: () => void; disabled: boolean }) {
  return <GoogleSigninButton size={GoogleSigninButton.Size.Wide} color={GoogleSigninButton.Color.Light}
    style={{ width: '100%', height: 52 }} accessibilityRole="button" accessibilityLabel="Đăng nhập bằng Google"
    accessibilityState={{ disabled }} disabled={disabled} onPress={onPress} />;
}
