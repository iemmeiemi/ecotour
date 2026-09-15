import { useState, type ComponentProps, type PropsWithChildren } from 'react';
import { Image, Pressable, StyleSheet, View, type ImageSourcePropType, type TextProps } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Eye from 'lucide-react-native/icons/eye';
import EyeOff from 'lucide-react-native/icons/eye-off';
import { SvgXml } from 'react-native-svg';
import { AppText, Button, Input, Screen } from './index';
import { Icon, IconButton } from './icon';
import { theme } from '../../theme/tokens';
import { brandXml, googleXml } from '../../features/auth/brand-assets';

const colors = theme.entry;
export function EntryText({ style, ...props }: TextProps) {
  return <AppText {...props} style={[entryStyles.body, style]} />;
}
export function EntryScreen({ children }: PropsWithChildren) {
  return <Screen edges={['top', 'left', 'right', 'bottom']} keyboardOffset={0} style={entryStyles.screen} contentStyle={entryStyles.content}>{children}</Screen>;
}
export function EntryHeader({ title, onBack, trailing }: { title?: string; onBack: () => void; trailing?: LucideIcon }) {
  return <View style={entryStyles.header}>
    <View style={entryStyles.back}><IconButton icon={ArrowLeft} label="Go back" onPress={onBack} /></View>
    {title ? <EntryText accessibilityRole="header" style={entryStyles.headerTitle}>{title}</EntryText>
      : <View style={entryStyles.brand}><View style={entryStyles.brandMark}><SvgXml xml={brandXml} width={10.5} height={11.667} accessible={false} /></View><EntryText style={entryStyles.brandName}>ECOTOUR</EntryText></View>}
    <View style={entryStyles.headerEnd}>{trailing && <Icon icon={trailing} size={theme.icon.compactSize} color="#9aafa5" />}</View>
  </View>;
}
export function EntryButton(props: ComponentProps<typeof Button>) {
  return <Button {...props} style={[entryStyles.button, props.style]} textStyle={[entryStyles.buttonText, props.textStyle]} />;
}
export function GoogleEntryButton({ title, ...props }: { title: string; onPress: () => void; disabled: boolean }) {
  return <EntryButton {...props} title={title} secondary style={entryStyles.google} textStyle={entryStyles.googleText}
    leading={<SvgXml xml={googleXml} width={20} height={20} accessible={false} />} />;
}
export function EntryInput({ icon, password = false, ...props }: ComponentProps<typeof Input> & { icon?: LucideIcon; password?: boolean }) {
  const [visible, setVisible] = useState(false);
  return <Input {...props} secureTextEntry={password && !visible} placeholderTextColor={colors.muted}
    labelStyle={entryStyles.label} controlStyle={[entryStyles.control, props.controlStyle]} style={[entryStyles.input, props.style]}
    leading={icon && <View style={entryStyles.inputIcon}><Icon icon={icon} size={theme.icon.compactSize} /></View>}
    trailing={password && <IconButton icon={visible ? EyeOff : Eye} label={`${visible ? 'Hide' : 'Show'} ${props.label.toLowerCase()}`} onPress={() => setVisible(!visible)} />} />;
}
export function EntryDivider({ children }: { children: string }) {
  return <View style={entryStyles.divider}><View style={entryStyles.line} /><EntryText style={entryStyles.dividerText}>{children}</EntryText><View style={entryStyles.line} /></View>;
}
export function EntryLink({ title, onPress }: { title: string; onPress: () => void }) {
  return <Pressable accessibilityRole="link" onPress={onPress} style={({ pressed }) => [entryStyles.link, pressed && { opacity: 0.6 }]}><EntryText style={entryStyles.linkText}>{title}</EntryText></Pressable>;
}
export function EntryPhoto({ source, height, label }: { source: ImageSourcePropType; height: number; label: string }) {
  const [failed, setFailed] = useState(false);
  return <View style={[entryStyles.photo, { height }]}>
    {failed ? <EntryText>{label}</EntryText> : <Image source={source} style={StyleSheet.absoluteFill} resizeMode="cover" accessibilityLabel={label} onError={() => setFailed(true)} />}
  </View>;
}
export function EntryError({ children }: PropsWithChildren) {
  return <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={entryStyles.error}>{children}</View>;
}
export const entryStyles = StyleSheet.create({
  screen: { backgroundColor: colors.background }, content: { padding: 20, paddingTop: 16, paddingBottom: 40, gap: 24, width: '100%', maxWidth: 520, alignSelf: 'center' },
  body: { fontFamily: colors.regular, fontSize: 14, lineHeight: 23, color: colors.text },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  back: { backgroundColor: colors.input, borderRadius: 24 }, headerEnd: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontFamily: colors.semibold, color: colors.ink, fontSize: 16, letterSpacing: 0.4, textAlign: 'center' },
  brand: { flexDirection: 'row', gap: 6, alignItems: 'center', backgroundColor: colors.surface, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 4 },
  brandMark: { width: 20, height: 20, borderRadius: 10, backgroundColor: colors.forest, justifyContent: 'center', alignItems: 'center' },
  brandName: { fontFamily: colors.bold, color: colors.forest, fontSize: 12, lineHeight: 16, letterSpacing: 1.2 },
  button: { minHeight: 52, borderRadius: 12, backgroundColor: colors.forest, paddingVertical: 14, gap: 12 },
  buttonText: { fontFamily: colors.semibold, fontWeight: 'normal', fontSize: 16, lineHeight: 24 },
  google: { backgroundColor: '#fff', borderWidth: 0, boxShadow: '0px 1px 2px rgba(0,0,0,0.05)' },
  googleText: { color: colors.ink, fontFamily: colors.medium, fontSize: 14, lineHeight: 20 },
  label: { fontFamily: colors.semibold, color: colors.ink, fontSize: 12, lineHeight: 16, letterSpacing: 0.6 },
  control: { borderRadius: 12, backgroundColor: colors.surface, borderWidth: 1, borderColor: 'transparent' },
  input: { borderWidth: 0, backgroundColor: 'transparent', color: colors.ink, fontFamily: colors.regular, fontSize: 14, minHeight: 48, paddingVertical: 12, paddingHorizontal: 16 },
  inputIcon: { paddingLeft: 12, marginRight: -4 },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 12 }, line: { flex: 1, height: 1, backgroundColor: colors.border },
  dividerText: { fontSize: 12, lineHeight: 16, letterSpacing: 0.6, color: colors.muted, textAlign: 'center', flexShrink: 1 },
  link: { minHeight: 48, justifyContent: 'center' }, linkText: { color: colors.forest, fontFamily: colors.semibold },
  photo: { overflow: 'hidden', borderRadius: 12, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  error: { padding: 14, backgroundColor: colors.errorBackground, borderRadius: 12, gap: 4 },
  form: { gap: 16 }, footer: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', columnGap: 5 },
  small: { fontSize: 12, lineHeight: 18 },
});
