import { useId, type PropsWithChildren } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps, type TextProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../../theme/tokens';

export function AppText({ variant = 'body', style, ...props }: TextProps & { variant?: 'body' | 'title' | 'heading' | 'muted' }) {
  return <Text {...props} style={[styles.text, variant === 'title' && styles.title, variant === 'heading' && styles.heading, variant === 'muted' && styles.muted, style]} />;
}
export function Screen({ children, scroll = true }: PropsWithChildren<{ scroll?: boolean }>) {
  return <SafeAreaView edges={['left', 'right', 'bottom']} style={styles.screen}>
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={96}>
      {scroll ? <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>{children}</ScrollView> : <View style={styles.flex}>{children}</View>}
    </KeyboardAvoidingView>
  </SafeAreaView>;
}
export function Button({ title, onPress, loading = false, disabled = false, secondary = false }: { title: string; onPress: () => void; loading?: boolean; disabled?: boolean; secondary?: boolean }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={title} accessibilityState={{ disabled: disabled || loading, busy: loading }} disabled={disabled || loading} onPress={onPress}
    style={({ pressed }) => [styles.button, secondary && styles.secondary, (disabled || loading) && styles.disabled, pressed && styles.pressed]}>
    {loading && <ActivityIndicator color={secondary ? theme.color.forest : theme.color.white} />}
    <AppText style={[styles.buttonText, secondary && { color: theme.color.forest }]}>{title}</AppText>
  </Pressable>;
}
export function Input({ label, error, ...props }: TextInputProps & { label: string; error?: string }) {
  const id = useId();
  return <View style={styles.gap}>
    <AppText nativeID={id}>{label}</AppText>
    <TextInput {...props} accessibilityLabel={label} accessibilityLabelledBy={id} style={[styles.input, props.style, error && styles.invalid]} placeholderTextColor={theme.color.muted} />
    {error && <AppText accessibilityRole="alert" style={styles.error}>{error}</AppText>}
  </View>;
}
export function Card({ children }: PropsWithChildren) { return <View style={styles.card}>{children}</View>; }
export function Loading({ message = 'Đang tải…' }: { message?: string }) { return <View style={styles.state} accessibilityLiveRegion="polite"><ActivityIndicator color={theme.color.forest} /><AppText>{message}</AppText></View>; }
export function Feedback({ title, message, retry }: { title: string; message?: string; retry?: () => void }) {
  return <View style={styles.state} accessibilityLiveRegion="polite"><AppText variant="heading">{title}</AppText>{message && <AppText>{message}</AppText>}{retry && <Button title="Thử lại" onPress={retry} />}</View>;
}
export const styles = StyleSheet.create({
  flex: { flex: 1 }, screen: { flex: 1, backgroundColor: theme.color.background },
  content: { padding: theme.space.lg, gap: theme.space.md, flexGrow: 1 }, gap: { gap: theme.space.sm },
  text: { color: theme.color.ink, fontSize: theme.font.body, lineHeight: 25, flexShrink: 1 },
  title: { fontSize: theme.font.title, lineHeight: 36, fontFamily: theme.font.serif, color: theme.color.deep },
  heading: { fontSize: theme.font.heading, lineHeight: 28, fontWeight: '600', color: theme.color.forest },
  muted: { color: theme.color.muted, fontSize: theme.font.small, lineHeight: 22 },
  button: { minHeight: 48, padding: theme.space.md, borderRadius: theme.radius.sm, backgroundColor: theme.color.forest, flexDirection: 'row', gap: theme.space.sm, alignItems: 'center', justifyContent: 'center' },
  secondary: { backgroundColor: theme.color.surface, borderWidth: 1, borderColor: theme.color.forest },
  buttonText: { color: theme.color.white, fontWeight: '600', textAlign: 'center' }, disabled: { opacity: 0.55 }, pressed: { opacity: 0.8 },
  input: { minHeight: 52, borderWidth: 1, borderColor: theme.color.muted, borderRadius: theme.radius.sm, backgroundColor: theme.color.surface, color: theme.color.ink, padding: theme.space.md, fontSize: theme.font.body },
  invalid: { borderColor: theme.color.error }, error: { color: theme.color.error },
  card: { padding: theme.space.lg, gap: theme.space.sm, borderRadius: theme.radius.md, backgroundColor: theme.color.surface, borderWidth: 1, borderColor: theme.color.border },
  state: { paddingVertical: theme.space.lg, gap: theme.space.md },
});
