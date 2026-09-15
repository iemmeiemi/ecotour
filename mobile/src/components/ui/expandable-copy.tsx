import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import ChevronDown from 'lucide-react-native/icons/chevron-down';
import ChevronUp from 'lucide-react-native/icons/chevron-up';
import { AppText } from '.';
import { Icon } from './icon';
import { useTranslation } from '../../providers/preferences';
import { theme } from '../../theme/tokens';

export function ExpandableCopy({ text, label }: { text: string; label: string }) {
  const [expanded, setExpanded] = useState(false);
  const t = useTranslation();
  return <View style={styles.content}>
    <AppText numberOfLines={expanded ? undefined : 3} style={styles.copy}>{text}</AppText>
    <Pressable accessibilityRole="button" accessibilityLabel={`${expanded ? t('Show less', 'Thu gọn') : t('See more', 'Xem thêm')}: ${label}`} accessibilityState={{ expanded }} onPress={() => setExpanded(value => !value)} style={styles.button}>
      <AppText style={styles.label}>{expanded ? t('Show less', 'Thu gọn') : t('See more', 'Xem thêm')}</AppText><Icon icon={expanded ? ChevronUp : ChevronDown} size={14} color={theme.entry.error} />
    </Pressable>
  </View>;
}
const styles = StyleSheet.create({
  content: { gap: 4 }, copy: { color: theme.entry.text, fontSize: 14, lineHeight: 24 },
  button: { minHeight: 44, flexDirection: 'row', gap: 8, alignItems: 'center', alignSelf: 'flex-start' }, label: { fontFamily: theme.entry.semibold, fontSize: 12, lineHeight: 16, color: theme.entry.error },
});
