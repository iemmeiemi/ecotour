// iOS requires its own OAuth client and URL scheme before enabling native sign-in.
export const isGoogleSignInAvailable = () => false;
export async function requestGoogleIdToken(): Promise<string | null> {
  throw new Error('Đăng nhập Google chưa khả dụng trên nền tảng này.');
}
export function GoogleLoginButton(_props: { onPress: () => void; disabled: boolean }) { return null; }
