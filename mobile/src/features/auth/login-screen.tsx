import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { ConnectivityNotice } from '../../components/ui/connectivity';
import { useSession } from '../../providers/session';
import { ApiError, errorMessage } from '../../services/api/errors';
import { theme } from '../../theme/tokens';
import { afterLogin, backFromAuth, openRegister } from '../../navigation/backstack';
import { isGoogleSignInAvailable, requestGoogleIdToken } from './google-signin';
import { EntryButton, EntryDivider, EntryError, EntryHeader, EntryInput, EntryLink, EntryPhoto, EntryScreen, EntryText, GoogleEntryButton, entryStyles } from '../../components/ui/entry';
import { useAuthAction } from './use-auth-action';
import { PolicyLink } from './policy-link';

export function LoginScreen() {
  const params = useLocalSearchParams<{ next?: string }>();
  const next = typeof params.next === 'string' && params.next.startsWith('/') ? params.next : undefined;
  const { session } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const emailError = email.trim().length > 320 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? 'Enter a valid email address.' : undefined;
  const passwordError = !password ? 'Enter your password.' : password.length > 72 ? 'Use no more than 72 characters.' : undefined;
  const mutation = useAuthAction((method: 'password' | 'google') => method === 'google'
    ? session.loginWithGoogle(requestGoogleIdToken) : session.login(email, password), () => {
    setPassword(''); afterLogin(next);
  });
  function submit() { setSubmitted(true); if (!emailError && !passwordError) mutation.submit('password'); }
  return <EntryScreen>
    <EntryHeader onBack={backFromAuth} />
    <View style={styles.intro}>
      <View style={styles.eyebrow}><View style={styles.rule} /><EntryText style={styles.eyebrowText}>TRAVELER ENTRY</EntryText></View>
      <EntryText accessibilityRole="header" style={styles.title}>Welcome back to your travel journal</EntryText>
      <EntryText>Log in to access your saved journeys, active tour bookings, and verified Eco Passport entries.</EntryText>
    </View>
    <EntryPhoto source={require('../../../assets/entry/login-landscape.png')} height={128} label="Terraced hills and forest in the morning light" />
    <ConnectivityNotice />
    <View style={entryStyles.form}>
      <EntryInput label="EMAIL ADDRESS" accessibilityLabel="Email address" value={email} onChangeText={value => { setEmail(value); mutation.reset(); }} placeholder="name@example.com"
        autoCapitalize="none" autoCorrect={false} keyboardType="email-address" autoComplete="email" textContentType="username"
        error={submitted ? emailError : undefined} editable={!mutation.isPending} controlStyle={styles.loginInput} />
      <EntryInput label="PASSWORD" accessibilityLabel="Password" value={password} onChangeText={value => { setPassword(value); mutation.reset(); }} placeholder="••••••••••••" password
        autoCapitalize="none" autoCorrect={false} autoComplete="current-password" textContentType="password" error={submitted ? passwordError : undefined}
        editable={!mutation.isPending} returnKeyType="go" onSubmitEditing={submit} controlStyle={styles.loginInput} />
      <View style={styles.recovery}><PolicyLink kind="recovery" title="Forgot password?" /></View>
      {mutation.isError && <EntryError><EntryText>{mutation.error instanceof ApiError && mutation.error.status === 401
        ? mutation.variables === 'google' ? 'Unable to verify Google sign-in. Please try again.' : 'Incorrect email or password.'
        : errorMessage(mutation.error)}</EntryText></EntryError>}
      <EntryButton title="Log in" loading={mutation.isPending && mutation.variables === 'password'} disabled={mutation.isPending} onPress={submit} />
    </View>
    <EntryDivider>OR CONTINUE WITH</EntryDivider>
    <GoogleEntryButton title="Continue with Google" disabled={mutation.isPending || !isGoogleSignInAvailable()} onPress={() => mutation.submit('google')} />
    {!isGoogleSignInAvailable() && <EntryText style={entryStyles.small}>Google sign-in is not available on this device.</EntryText>}
    {mutation.isPending && mutation.variables === 'google' && <EntryText accessibilityLiveRegion="polite">Signing in with Google…</EntryText>}
    <View style={entryStyles.footer}><EntryText>New to EcoTour?</EntryText><EntryLink title="Create an account" onPress={() => openRegister(next)} /></View>
  </EntryScreen>;
}
const styles = StyleSheet.create({
  intro: { gap: 8 }, eyebrow: { flexDirection: 'row', alignItems: 'center', gap: 8 }, rule: { width: 24, height: 2, backgroundColor: theme.entry.forest },
  eyebrowText: { fontFamily: theme.entry.semibold, color: theme.entry.forest, fontSize: 12, lineHeight: 16, letterSpacing: 0.6 },
  title: { fontFamily: theme.entry.bold, color: theme.entry.ink, fontSize: 28, lineHeight: 35, letterSpacing: -0.7 },
  loginInput: { backgroundColor: theme.entry.input, borderRadius: 8 }, recovery: { alignItems: 'flex-end', marginTop: -12 },
});
