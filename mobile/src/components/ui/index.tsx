import { useId, type PropsWithChildren, type ReactNode } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type StyleProp, type TextInputProps, type TextProps, type TextStyle, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { theme } from '../../theme/tokens';
import { useTranslation } from '../../providers/preferences';

export function AppText({ variant = 'body', style, ...props }: TextProps & { variant?: 'body' | 'title' | 'heading' | 'muted' }) {
  return <Text {...props} style={[styles.text, variant === 'title' && styles.title, variant === 'heading' && styles.heading, variant === 'muted' && styles.muted, style]} />;
}

export function Screen({ children, scroll = true, edges = ['left', 'right', 'bottom'], style, contentStyle, keyboardOffset = 96 }: PropsWithChildren<{
  scroll?: boolean; edges?: Edge[]; style?: StyleProp<ViewStyle>; contentStyle?: StyleProp<ViewStyle>; keyboardOffset?: number;
}>) {
  return <SafeAreaView edges={edges} style={[styles.screen, style]}>
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={keyboardOffset}>
      {scroll ? <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.content, contentStyle]}>{children}</ScrollView> : <View style={styles.flex}>{children}</View>}
    </KeyboardAvoidingView>
  </SafeAreaView>;
}

export function Button({ title, onPress, loading = false, disabled = false, secondary = false, size = 'default', style, textStyle, leading, trailing }: {
  title: string; onPress: () => void; loading?: boolean; disabled?: boolean; secondary?: boolean;
  style?: StyleProp<ViewStyle>; textStyle?: StyleProp<TextStyle>; leading?: ReactNode; trailing?: ReactNode; size?: 'default' | 'compact';
}) {
  return <Pressable accessibilityRole="button" accessibilityLabel={title} accessibilityState={{ disabled: disabled || loading, busy: loading }} disabled={disabled || loading} onPress={onPress}
    style={({ pressed }) => [styles.button, size === 'compact' && styles.compactButton, secondary && styles.secondary, style, (disabled || loading) && styles.disabled, pressed && styles.pressed]}>
    {loading && <ActivityIndicator color={secondary ? theme.color.forest : theme.color.white} />}
    {!loading && leading}<AppText style={[styles.buttonText, size === 'compact' && styles.compactButtonText, secondary && { color: theme.color.forest }, textStyle]}>{title}</AppText>{!loading && trailing}
  </Pressable>;
}

export function Input({ label, error, labelStyle, controlStyle, leading, trailing, ...props }: TextInputProps & {
  label: string; error?: string; labelStyle?: StyleProp<TextStyle>; controlStyle?: StyleProp<ViewStyle>; leading?: ReactNode; trailing?: ReactNode;
}) {
  const id = useId();
  return <View style={styles.gap}>
    <AppText nativeID={id} style={labelStyle}>{label}</AppText>
    <View style={[styles.control, controlStyle, error && styles.invalid]}>{leading}
      <TextInput {...props} accessibilityLabel={props.accessibilityLabel ?? label} accessibilityLabelledBy={props.accessibilityLabel ? undefined : id} style={[styles.input, styles.flex, props.style, error && styles.invalid]} placeholderTextColor={props.placeholderTextColor ?? theme.color.muted} />
      {trailing}
    </View>
    {error && <AppText accessibilityRole="alert" style={styles.error}>{error}</AppText>}
  </View>;
}

export function Card({ children, style }: PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Loading({ message }: { message?: string }) {
  const t = useTranslation();
  return <View style={styles.state} accessibilityLiveRegion="polite"><ActivityIndicator color={theme.color.forest} /><AppText>{message ?? t('Loading...', 'Đang tải...')}</AppText></View>;
}

export function Feedback({ title, message, retry, retrySize = 'default' }: { title: string; message?: string; retry?: () => void; retrySize?: 'default' | 'compact' }) {
  const t = useTranslation();
  return <View style={styles.state} accessibilityLiveRegion="polite"><AppText variant="heading">{title}</AppText>{message && <AppText>{message}</AppText>}{retry && <Button title={t('Try again', 'Thử lại')} size={retrySize} onPress={retry} />}</View>;
}

export const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: theme.color.background },
  content: { padding: theme.space.lg, gap: theme.space.md, flexGrow: 1 },
  gap: { gap: theme.space.sm },
  text: { color: theme.color.ink, fontFamily: theme.entry.regular, fontSize: theme.font.body, lineHeight: 25, letterSpacing: 0, flexShrink: 1 },
  title: { fontSize: theme.font.title, lineHeight: 36, fontFamily: theme.font.serif, color: theme.color.deep },
  heading: { fontSize: theme.font.heading, lineHeight: 28, fontWeight: '600', color: theme.color.forest },
  muted: { color: theme.color.muted, fontSize: theme.font.small, lineHeight: 22 },
  button: { minHeight: 48, padding: theme.space.md, borderRadius: theme.radius.sm, backgroundColor: theme.color.forest, flexDirection: 'row', gap: theme.space.sm, alignItems: 'center', justifyContent: 'center' },
  compactButton: { minHeight: 44, paddingHorizontal: 12, paddingVertical: 12 },
  compactButtonText: { fontSize: 12, lineHeight: 16 },
  secondary: { backgroundColor: theme.color.surface, borderWidth: 1, borderColor: theme.color.forest },
  buttonText: { color: theme.color.white, fontWeight: '600', textAlign: 'center' },
  disabled: { opacity: 0.55 },
  pressed: { opacity: 0.8 },
  input: { minHeight: 52, borderWidth: 1, borderColor: theme.color.muted, borderRadius: theme.radius.sm, backgroundColor: theme.color.surface, color: theme.color.ink, padding: theme.space.md, fontSize: theme.font.body },
  invalid: { borderColor: theme.color.error },
  error: { color: theme.color.error },
  control: { flexDirection: 'row', alignItems: 'center' },
  card: { padding: theme.space.lg, gap: theme.space.sm, borderRadius: theme.radius.md, backgroundColor: theme.color.surface, borderWidth: 1, borderColor: theme.color.border },
  state: { paddingVertical: theme.space.lg, gap: theme.space.md },
});
