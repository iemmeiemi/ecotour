import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import Check from 'lucide-react-native/icons/check';
import IdCard from 'lucide-react-native/icons/id-card';
import Leaf from 'lucide-react-native/icons/leaf';
import LockKeyhole from 'lucide-react-native/icons/lock-keyhole';
import Mail from 'lucide-react-native/icons/mail';
import RotateCcwKey from 'lucide-react-native/icons/rotate-ccw-key';
import Shield from 'lucide-react-native/icons/shield';
import Sprout from 'lucide-react-native/icons/sprout';
import { Icon } from '../../components/ui/icon';
import { ConnectivityNotice } from '../../components/ui/connectivity';
import { useSession } from '../../providers/session';
import { ApiError, errorMessage } from '../../services/api/errors';
import { theme } from '../../theme/tokens';
import { afterLogin, afterRegister, openLogin } from '../../navigation/backstack';
import { EntryButton, EntryDivider, EntryError, EntryHeader, EntryInput, EntryLink, EntryPhoto, EntryScreen, EntryText, GoogleEntryButton, entryStyles } from '../../components/ui/entry';
import { isGoogleSignInAvailable, requestGoogleIdToken } from './google-signin';
import { passwordStrength, validateRegistration, type RegistrationForm } from './registration-model';
import { useAuthAction } from './use-auth-action';
import { PolicyLink } from './policy-link';

export function RegisterScreen() {
  const params = useLocalSearchParams<{ next?: string }>();
  const next = typeof params.next === 'string' && params.next.startsWith('/') ? params.next : undefined;
  const { session } = useSession();
  const [form, setForm] = useState<RegistrationForm>({ displayName: '', email: '', password: '', confirmation: '', accepted: false });
  const [submitted, setSubmitted] = useState(false);
  const errors = validateRegistration(form);
  const strength = passwordStrength(form.password);
  const mutation = useAuthAction((method: 'password' | 'google') => method === 'google'
    ? session.loginWithGoogle(requestGoogleIdToken) : session.register({ displayName: form.displayName, email: form.email, password: form.password }), () => {
    setForm(current => ({ ...current, password: '', confirmation: '' }));
    if (next) afterLogin(next);
    else afterRegister();
  });
  function update<K extends keyof RegistrationForm>(key: K, value: RegistrationForm[K]) { setForm(current => ({ ...current, [key]: value })); mutation.reset(); }
  function submit() { setSubmitted(true); if (!Object.values(errors).some(Boolean)) mutation.submit('password'); }
  const login = () => openLogin(next);
  const duplicate = mutation.error instanceof ApiError && mutation.error.status === 409 && mutation.error.code === 'email_taken';
  return <EntryScreen>
    <EntryHeader title="Create Account" onBack={login} trailing={Sprout} />
    <EntryPhoto source={require('../../../assets/entry/register-forest.png')} height={96} label="Sunlight streaming through a green forest" />
    <GoogleEntryButton title="Sign up with Google" disabled={mutation.isPending || !isGoogleSignInAvailable()} onPress={() => mutation.submit('google')} />
    {!isGoogleSignInAvailable() && <EntryText style={entryStyles.small}>Google sign-in is not available on this device.</EntryText>}
    {mutation.isPending && mutation.variables === 'google' && <EntryText accessibilityLiveRegion="polite">Signing up with Google…</EntryText>}
    <EntryDivider>OR REGISTER WITH EMAIL</EntryDivider>
    <ConnectivityNotice />
    <View style={entryStyles.form}>
      <EntryInput label="Full Legal Name" icon={IdCard} placeholder="Your full name" value={form.displayName} onChangeText={value => update('displayName', value)}
        autoComplete="name" textContentType="name" autoCapitalize="words" editable={!mutation.isPending} error={submitted ? errors.displayName : undefined} />
      <EntryInput label="Email Address" icon={Mail} placeholder="name@example.com" value={form.email} onChangeText={value => update('email', value)} keyboardType="email-address"
        autoCapitalize="none" autoCorrect={false} autoComplete="email" textContentType="emailAddress" editable={!mutation.isPending} error={submitted ? errors.email : undefined} />
      <EntryInput label="Password" icon={LockKeyhole} password placeholder="8–72 characters" value={form.password} onChangeText={value => update('password', value)}
        autoCapitalize="none" autoCorrect={false} autoComplete="new-password" textContentType="newPassword" editable={!mutation.isPending} error={submitted ? errors.password : undefined} />
      <View style={styles.strength} accessibilityLabel={`Password strength: ${strength.label}`}>
        <View style={styles.strengthRow}><EntryText style={entryStyles.small}>Security Strength</EntryText><View style={styles.strengthValue}><Icon icon={Shield} size={theme.icon.compactSize} color={theme.entry.forest} /><EntryText style={entryStyles.small}>{strength.label}</EntryText></View></View>
        <View style={styles.bars}>{[1, 2, 3].map(level => <View key={level} style={[styles.bar, level <= strength.level && styles.activeBar]} />)}</View>
      </View>
      <EntryInput label="Confirm Password" icon={RotateCcwKey} password placeholder="Repeat your password" value={form.confirmation} onChangeText={value => update('confirmation', value)}
        autoCapitalize="none" autoCorrect={false} autoComplete="new-password" textContentType="newPassword" editable={!mutation.isPending} error={submitted ? errors.confirmation : undefined} returnKeyType="done" onSubmitEditing={submit} />
      <View style={styles.consent}>
        <Pressable accessibilityRole="checkbox" accessibilityLabel="I agree to the EcoTour terms and responsible travel charter" accessibilityState={{ checked: form.accepted, disabled: mutation.isPending }}
          disabled={mutation.isPending} onPress={() => update('accepted', !form.accepted)} style={styles.checkboxTouch}>
          <View style={[styles.checkbox, form.accepted && styles.checked]}>{form.accepted && <Icon icon={Check} size={theme.icon.compactSize} color="#fff" />}</View>
        </Pressable>
        <View style={styles.consentCopy}><EntryText style={entryStyles.small}>I agree to the EcoTour Terms of Service and Privacy Policy, including our Community Responsible Travel Charter.</EntryText>
          <PolicyLink kind="terms" title="Terms of Service" /><PolicyLink kind="privacy" title="Privacy Policy" /><PolicyLink kind="charter" title="Travel Charter" />
        </View>
      </View>
      {submitted && errors.accepted && <EntryError><EntryText>{errors.accepted}</EntryText></EntryError>}
      {mutation.isError && <EntryError><EntryText>{duplicate ? 'An account with this email address already exists.' : errorMessage(mutation.error)}</EntryText>
        {duplicate && <EntryLink title="Log in instead" onPress={login} />}
      </EntryError>}
      <EntryButton title="Create account" onPress={submit} loading={mutation.isPending && mutation.variables === 'password'} disabled={mutation.isPending}
        trailing={<Icon icon={Sprout} size={theme.icon.compactSize} color="#fff" />} />
    </View>
    <View style={styles.pledge}><View style={styles.pledgeIcon}><Icon icon={Leaf} size={theme.icon.compactSize} color={theme.entry.forest} /></View>
      <EntryText style={styles.pledgeTitle}>Travel with care. Leave no trace.</EntryText>
    </View>
    <View style={entryStyles.footer}><EntryText>Already have an account?</EntryText><EntryLink title="Log in" onPress={login} /></View>
  </EntryScreen>;
}
const styles = StyleSheet.create({
  strength: { marginTop: -8, gap: 6 }, strengthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  strengthValue: { flexDirection: 'row', alignItems: 'center', gap: 4 }, bars: { flexDirection: 'row', gap: 6 }, bar: { flex: 1, height: 6, borderRadius: 99, backgroundColor: theme.entry.border }, activeBar: { backgroundColor: theme.entry.forest },
  consent: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: theme.entry.surface, borderRadius: 12, padding: 8 },
  checkboxTouch: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }, checkbox: { width: 22, height: 22, borderWidth: 1, borderColor: theme.entry.forest, borderRadius: 6 }, checked: { backgroundColor: theme.entry.forest },
  consentCopy: { flex: 1, paddingVertical: 8 }, pledge: { padding: 16, borderRadius: 12, backgroundColor: theme.entry.input, flexDirection: 'row', gap: 12, alignItems: 'center' },
  pledgeIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: theme.entry.mint, alignItems: 'center', justifyContent: 'center' }, pledgeTitle: { fontFamily: theme.entry.semibold, color: theme.entry.ink, flex: 1 },
});
