import type { PropsWithChildren } from 'react';
import { Modal, ScrollView, StyleSheet, View } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import X from 'lucide-react-native/icons/x';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from '../../components/ui';
import { Icon, IconButton } from '../../components/ui/icon';
import { useTranslation } from '../../providers/preferences';
import { theme } from '../../theme/tokens';

export function BookingHeading({ title }: { title: string }) {
  return <View style={bookingStyles.headingRow}><View style={bookingStyles.accent} /><AppText accessibilityRole="header" style={bookingStyles.heading}>{title}</AppText></View>;
}
export function BookingFact({ icon, label, children }: PropsWithChildren<{ icon: LucideIcon; label: string }>) {
  return <View style={bookingStyles.fact}><View style={bookingStyles.factIcon}><Icon icon={icon} size={20} /></View><View style={bookingStyles.flex}><AppText style={bookingStyles.label}>{label}</AppText>{children}</View></View>;
}
export function BookingSheet({ title, visible, onClose, children }: PropsWithChildren<{ title: string; visible: boolean; onClose: () => void }>) {
  const t = useTranslation();
  return <Modal transparent animationType="slide" visible={visible} onRequestClose={onClose}>
    <View style={bookingStyles.scrim}><SafeAreaView edges={['bottom', 'left', 'right']} style={bookingStyles.sheet} accessibilityViewIsModal>
      <View style={bookingStyles.sheetHeader}><AppText accessibilityRole="header" style={bookingStyles.heading}>{title}</AppText><IconButton icon={X} label={t('Close', 'Đóng')} onPress={onClose} /></View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={bookingStyles.sheetBody}>{children}</ScrollView>
    </SafeAreaView></View>
  </Modal>;
}
export const bookingStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.entry.background }, frame: { flex: 1, width: '100%', maxWidth: 512, alignSelf: 'center' },
  content: { padding: 20, paddingBottom: 32, gap: 24 }, section: { gap: 12 }, flex: { flex: 1, minWidth: 0, gap: 4 },
  headingRow: { flexDirection: 'row', alignItems: 'center', gap: 8 }, accent: { width: 4, height: 16, backgroundColor: theme.entry.forest, borderRadius: 2 },
  heading: { flexShrink: 1, fontFamily: 'SourceSerif4_600SemiBold', color: theme.entry.deep, fontSize: 22, lineHeight: 28 },
  title: { fontFamily: 'SourceSerif4_600SemiBold', color: theme.entry.deep, fontSize: 22, lineHeight: 28 },
  copy: { color: theme.entry.text, fontSize: 14, lineHeight: 20 }, strong: { color: theme.entry.ink, fontFamily: theme.entry.semibold, fontSize: 14, lineHeight: 20 },
  label: { color: theme.entry.text, fontFamily: theme.entry.semibold, fontSize: 12, lineHeight: 16 }, small: { color: theme.entry.text, fontSize: 11, lineHeight: 16 },
  sample: { color: '#715015', fontSize: 11, lineHeight: 16 }, notice: { backgroundColor: theme.entry.surface, borderRadius: 8, padding: 12, gap: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }, divider: { height: 1, backgroundColor: theme.entry.border, marginVertical: 4 },
  panel: { backgroundColor: '#fff', borderWidth: 1, borderColor: theme.entry.border, padding: 16, gap: 12, borderRadius: 8 },
  button: { minHeight: 48, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 8 }, buttonText: { fontFamily: theme.entry.semibold, fontWeight: 'normal', fontSize: 12, lineHeight: 16 },
  fact: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' }, factIcon: { width: 24, height: 24, justifyContent: 'center', alignItems: 'center' },
  scrim: { flex: 1, backgroundColor: '#00000066', justifyContent: 'flex-end' }, sheet: { maxHeight: '90%', backgroundColor: theme.entry.background, borderTopLeftRadius: 8, borderTopRightRadius: 8, width: '100%', maxWidth: 512, alignSelf: 'center' },
  sheetHeader: { flexDirection: 'row', paddingLeft: 20, paddingRight: 8, alignItems: 'center', justifyContent: 'space-between', gap: 8 }, sheetBody: { padding: 20, gap: 14 },
});
