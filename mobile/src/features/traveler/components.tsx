import { Alert, Pressable, ScrollView, StyleSheet, View, type ViewStyle, type StyleProp } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { PropsWithChildren } from 'react';
import type { LucideIcon } from 'lucide-react-native';
import BookOpen from 'lucide-react-native/icons/book-open';
import Compass from 'lucide-react-native/icons/compass';
import BadgeCheck from 'lucide-react-native/icons/badge-check';
import UserRound from 'lucide-react-native/icons/user-round';
import ScanQrCode from 'lucide-react-native/icons/scan-qr-code';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { Card } from '../../components/ui';
import { Icon } from '../../components/ui/icon';
import { useSession } from '../../providers/session';
import { useTranslation } from '../../providers/preferences';
import { openExplore, openJournal, openProfile, openScanner } from '../../navigation/backstack';
import { EntryText } from '../../components/ui/entry';
import { theme } from '../../theme/tokens';

export function TravelerShell({ children, active, contentStyle }: PropsWithChildren<{ active: 'journal' | 'explore' | 'profile'; contentStyle?: StyleProp<ViewStyle> }>) {
  const { status } = useSession();
  const t = useTranslation();
  const authenticated = status === 'authenticated';
  const scan = () => openScanner(authenticated);
  return <SafeAreaView style={travelerStyles.screen}>
    <View style={[travelerStyles.frame, active === 'explore' && travelerStyles.exploreFrame]}>
      <ScrollView contentContainerStyle={[travelerStyles.content, contentStyle]} keyboardShouldPersistTaps="handled">{children}</ScrollView>
      <View style={travelerStyles.floating}>
        <Pressable accessibilityRole="button" accessibilityLabel={t('Verify participation', 'Xác minh tham gia')} onPress={scan} style={[travelerStyles.verify, active === 'explore' && travelerStyles.compactVerify]}><Icon icon={BadgeCheck} size={theme.icon.compactSize} color={theme.entry.forest} /></Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={t('Scan QR code', 'Quét mã QR')} onPress={scan} style={travelerStyles.scan}><Icon icon={ScanQrCode} color="#fff" /></Pressable>
      </View>
      <View style={travelerStyles.nav}>
        <NavItem icon={BookOpen} label={t('Journal', 'Nhật ký')} selected={active === 'journal'} onPress={openJournal} />
        <NavItem icon={Compass} label={t('Explore', 'Khám phá')} selected={active === 'explore'} onPress={openExplore} />
        <NavItem icon={BadgeCheck} label={t('Passport', 'Hộ chiếu')} onPress={() => unavailable(t('Eco Passport', 'Hộ chiếu Eco'), t('This screen is not available yet.', 'Màn hình này chưa khả dụng.'))} />
        <NavItem icon={UserRound} label={t('Profile', 'Hồ sơ')} selected={active === 'profile'} onPress={() => openProfile(authenticated)} />
      </View>
    </View>
  </SafeAreaView>;
}
function NavItem({ icon, label, selected = false, onPress }: { icon: LucideIcon; label: string; selected?: boolean; onPress: () => void }) {
  return <Pressable accessibilityRole="tab" accessibilityLabel={label} accessibilityState={{ selected }} onPress={onPress} style={travelerStyles.navItem}>
    <Icon icon={icon} size={theme.icon.compactSize} color={selected ? theme.entry.forest : theme.entry.muted} />
    <EntryText style={[travelerStyles.navLabel, selected && { color: theme.entry.forest }]}>{label}</EntryText>
  </Pressable>;
}
export function TravelerCard({ children, style }: PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) {
  return <Card style={[travelerStyles.card, style]}>{children}</Card>;
}
export function MockBadge({ source }: { source: 'mock' | 'api' }) {
  const t = useTranslation();
  return source === 'mock' ? <View style={travelerStyles.mockBadge}><EntryText style={travelerStyles.mockText}>{t('Mock data', 'Dữ liệu mẫu')}</EntryText></View> : null;
}
export function SectionHeading({ title, detail }: { title: string; detail?: string }) {
  return <View style={travelerStyles.sectionHeading}><EntryText accessibilityRole="header" style={travelerStyles.sectionLabel}>{title}</EntryText>{detail && <EntryText style={travelerStyles.small}>{detail}</EntryText>}</View>;
}
export function SettingsRow({ icon, title, description, value, onPress }: { icon: LucideIcon; title: string; description: string; value: string; onPress: () => void }) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [travelerStyles.settingsRow, pressed && { opacity: 0.7 }]}>
    <View style={travelerStyles.rowIcon}><Icon icon={icon} size={theme.icon.compactSize} color={theme.entry.forest} /></View>
    <View style={travelerStyles.rowCopy}><EntryText style={travelerStyles.rowTitle}>{title}</EntryText><EntryText style={travelerStyles.small}>{description}</EntryText></View>
    <EntryText style={travelerStyles.rowValue}>{value}</EntryText><Icon icon={ChevronRight} size={theme.icon.compactSize} />
  </Pressable>;
}
export const unavailable = (title: string, message = 'This screen is not available yet.') => Alert.alert(title, message);
export const travelerStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.entry.background }, frame: { flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center' },
  exploreFrame: { maxWidth: 512 }, compactVerify: { width: 44, height: 44, borderRadius: 22 },
  content: { padding: 20, paddingBottom: 160, gap: 24, flexGrow: 1 },
  nav: { flexDirection: 'row', backgroundColor: theme.entry.background, borderTopWidth: 1, borderTopColor: theme.entry.border, paddingHorizontal: 8, boxShadow: '0px -2px 12px rgba(27,67,50,0.06)' },
  navItem: { flex: 1, minWidth: 48, minHeight: 56, paddingVertical: 8, alignItems: 'center', justifyContent: 'center', gap: 2 }, navLabel: { fontSize: 11, lineHeight: 16, color: theme.entry.muted, textAlign: 'center' },
  floating: { position: 'absolute', right: 20, bottom: 76, alignItems: 'center', gap: 12 },
  verify: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#fff', borderWidth: 1, borderColor: theme.entry.border, alignItems: 'center', justifyContent: 'center', elevation: 3 },
  scan: { width: 56, height: 56, borderRadius: 28, backgroundColor: theme.entry.forest, alignItems: 'center', justifyContent: 'center', elevation: 4 },
  card: { backgroundColor: '#fff', padding: 16, borderColor: '#c1c8c280', borderRadius: 16, gap: 16, overflow: 'hidden' },
  small: { fontSize: 11, lineHeight: 17 }, sectionHeading: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8, paddingHorizontal: 4 },
  sectionLabel: { fontSize: 12, lineHeight: 16, letterSpacing: 0.6, fontFamily: theme.entry.bold }, section: { gap: 10 },
  mockBadge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, backgroundColor: '#fff0cf' }, mockText: { color: '#715015', fontFamily: theme.entry.semibold, fontSize: 10, lineHeight: 15 },
  settingsRow: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 14, minHeight: 68, borderBottomWidth: 1, borderBottomColor: theme.entry.input },
  rowIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#e8e8e5', marginRight: 4 }, rowCopy: { flex: 1, gap: 2 },
  rowTitle: { fontFamily: theme.entry.semibold, color: theme.entry.ink, fontSize: 14, lineHeight: 20 }, rowValue: { fontSize: 12, lineHeight: 16, maxWidth: '24%', textAlign: 'right' },
  serif: { fontFamily: 'SourceSerif4_600SemiBold', color: theme.entry.deep, fontSize: 24, lineHeight: 32 },
});
