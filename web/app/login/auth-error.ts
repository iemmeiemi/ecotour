const messages: Record<string, string> = {
  AccessDenied: "This account is not allowed to sign in.",
  Callback: "Google sign-in could not finish. Try again, or use email.",
  Configuration: "Google sign-in is unavailable from this machine right now. You can still sign in with email.",
  CredentialsSignin: "Email or password is incorrect.",
  OAuthAccountNotLinked: "This email is already used with a different sign-in method.",
  OAuthCallback: "Google sign-in could not finish. Try again, or use email.",
  OAuthCreateAccount: "Google sign-in could not create an account. Try again, or use email.",
  OAuthSignin: "Google sign-in could not start. Try again, or use email.",
};

export function loginErrorMessage(error: string | string[] | undefined) {
  const code = Array.isArray(error) ? error[0] : error;
  if (!code) {
    return null;
  }
  return messages[code] ?? "Sign-in failed. Try again, or use email.";
}
