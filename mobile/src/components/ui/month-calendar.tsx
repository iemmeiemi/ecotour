import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { AppText } from '.';
import { IconButton } from './icon';
import { calendarLabel, calendarMonthLabel, monthGrid, shiftMonth } from './calendar-model';
import { usePreferences, useTranslation } from '../../providers/preferences';
import { theme } from '../../theme/tokens';

type Props = {
  value: string;
  availableDates: readonly string[];
  minDate: string;
  maxDate: string;
  disabled?: boolean;
  onChange: (date: string) => void;
};

export function MonthCalendar({ value, availableDates, minDate, maxDate, disabled = false, onChange }: Props) {
  const { language } = usePreferences();
  const t = useTranslation();
  const firstMonth = minDate.slice(0, 7);
  const lastMonth = maxDate.slice(0, 7) < firstMonth ? firstMonth : maxDate.slice(0, 7);
  const [browsedMonth, setBrowsedMonth] = useState((value || availableDates[0] || minDate).slice(0, 7));
  const month = browsedMonth < firstMonth ? firstMonth : browsedMonth > lastMonth ? lastMonth : browsedMonth;
  const available = new Set(availableDates);
  const weekdays = language === 'vi' ? ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'] : ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  return <View style={styles.calendar}>
    <View style={styles.header}>
      <IconButton icon={ChevronLeft} size={18} style={styles.arrow} label={t('Previous month', 'Tháng trước')} disabled={disabled || month <= firstMonth} onPress={() => setBrowsedMonth(shiftMonth(month, -1))} />
      <AppText accessibilityRole="header" accessibilityLiveRegion="polite" style={styles.month}>{calendarMonthLabel(month, language)}</AppText>
      <IconButton icon={ChevronRight} size={18} style={styles.arrow} label={t('Next month', 'Tháng sau')} disabled={disabled || month >= lastMonth} onPress={() => setBrowsedMonth(shiftMonth(month, 1))} />
    </View>
    <View style={styles.week}>{weekdays.map((day, index) => <View key={index} style={styles.cell}><AppText style={styles.weekday}>{day}</AppText></View>)}</View>
    {monthGrid(month).map((week, index) => <View key={index} style={styles.week}>
      {week.map(date => {
        const selectable = !disabled && date.inMonth && date.key >= minDate && date.key <= maxDate && available.has(date.key);
        const selected = date.key === value;
        return <Pressable key={date.key} accessibilityRole="button" accessibilityLabel={calendarLabel(date.key, language)}
          accessibilityState={{ selected, disabled: !selectable }} disabled={!selectable}
          onPress={() => { if (selectable) onChange(date.key); }} style={styles.day}>
          <View style={[styles.dayFace, selected && styles.selected, !date.inMonth && styles.outside]}>
            <AppText style={[styles.dayText, !selectable && styles.unavailable, selected && styles.selectedText]}>{date.day}</AppText>
            <View style={[styles.marker, selectable && styles.availableMarker, selected && styles.selectedMarker]} />
          </View>
        </Pressable>;
      })}
    </View>)}
    <View style={styles.legend}><View style={[styles.marker, styles.availableMarker]} /><AppText style={styles.legendText}>{t('Scheduled dates', 'Ngày có lịch diễn ra')}</AppText></View>
  </View>;
}

const styles = StyleSheet.create({
  calendar: { gap: 4 }, header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  arrow: { minWidth: 44, minHeight: 44, width: 44, height: 44 }, month: { flex: 1, textAlign: 'center', fontFamily: theme.entry.semibold, fontSize: 14, lineHeight: 20, color: theme.entry.deep },
  week: { flexDirection: 'row' }, cell: { flex: 1, alignItems: 'center', minWidth: 0, paddingVertical: 6 }, weekday: { fontFamily: theme.entry.medium, color: theme.entry.text, fontSize: 11, lineHeight: 16 },
  day: { flex: 1, minWidth: 0, minHeight: 44, alignItems: 'center', justifyContent: 'center' }, dayFace: { minHeight: 36, width: '100%', maxWidth: 40, paddingVertical: 4, alignItems: 'center', justifyContent: 'center', borderRadius: 8, gap: 2 },
  dayText: { fontFamily: theme.entry.semibold, fontSize: 12, lineHeight: 18, color: theme.entry.deep }, unavailable: { color: '#717973', fontFamily: theme.entry.regular }, outside: { opacity: 0.4 }, selected: { backgroundColor: theme.entry.deep }, selectedText: { color: '#fff' },
  marker: { width: 4, height: 4, borderRadius: 2, backgroundColor: 'transparent' }, availableMarker: { backgroundColor: theme.entry.forest }, selectedMarker: { backgroundColor: '#fff' },
  legend: { flexDirection: 'row', gap: 6, alignItems: 'center', paddingTop: 6 }, legendText: { fontSize: 10, lineHeight: 15, color: theme.entry.text },
});
