import { Pressable, StyleSheet, View } from 'react-native';
import Minus from 'lucide-react-native/icons/minus';
import Plus from 'lucide-react-native/icons/plus';
import { AppText } from '../../components/ui';
import { IconButton } from '../../components/ui/icon';
import { MonthCalendar } from '../../components/ui/month-calendar';
import { calendarLabel } from '../../components/ui/calendar-model';
import { usePreferences, useTranslation } from '../../providers/preferences';
import type { OccurrenceDto } from '../../services/api/dto';
import { theme } from '../../theme/tokens';
import { canSelectSchedule, scheduleDay, scheduleTime } from './schedule-model';

type Props = {
  schedules: OccurrenceDto[];
  date: string;
  occurrenceId: string;
  quantity: number;
  capacity?: number;
  disabled: boolean;
  onDateChange: (date: string) => void;
  onOccurrenceChange: (id: string) => void;
  onQuantityChange: (quantity: number) => void;
};

export function ExperienceSchedule({ schedules, date, occurrenceId, quantity, capacity, disabled, onDateChange, onOccurrenceChange, onQuantityChange }: Props) {
  const { language } = usePreferences();
  const t = useTranslation();
  const today = scheduleDay(new Date().toISOString());
  const dates = [...new Set(schedules.map(item => scheduleDay(item.startsAt)))].sort();
  const availableDates = [...new Set(schedules.filter(item => canSelectSchedule(item, 1)).map(item => scheduleDay(item.startsAt)))].sort();
  const slots = schedules.filter(item => scheduleDay(item.startsAt) === date);
  return <>
    <AppText style={styles.label}>{t('EXPERIENCE DATE', 'NGÀY DIỄN RA')}</AppText>
    <MonthCalendar value={date} availableDates={availableDates} minDate={today} maxDate={dates.at(-1) ?? today} disabled={disabled} onChange={onDateChange} />
    {!!date && <AppText style={styles.date} accessibilityLiveRegion="polite">{calendarLabel(date, language)}</AppText>}
    <AppText style={styles.label}>{t('AVAILABLE TIMES', 'KHUNG GIỜ TRẢI NGHIỆM')}</AppText>
    {!date && <AppText style={styles.hint}>{t('Select a date to see its times.', 'Chọn ngày để xem các khung giờ.')}</AppText>}
    {!!date && !slots.length && <AppText style={styles.hint}>{t('This date no longer has a schedule. Choose another date.', 'Ngày này không còn lịch diễn ra. Hãy chọn ngày khác.')}</AppText>}
    <View style={styles.slots}>
      {slots.map(item => {
        const available = canSelectSchedule(item, 1);
        const selected = item.id === occurrenceId;
        const time = `${scheduleTime(item.startsAt, language)} - ${scheduleTime(item.endsAt, language)}`;
        return <Pressable key={item.id} accessibilityRole="button" accessibilityLabel={time} accessibilityState={{ selected, disabled: disabled || !available }} disabled={disabled || !available} onPress={() => onOccurrenceChange(item.id)}
          style={[styles.slot, selected && styles.selectedSlot, !available && styles.disabledSlot]}>
          <View style={[styles.radio, selected && styles.checkedRadio]}>{selected && <View style={styles.radioDot} />}</View>
          <View style={styles.slotCopy}><AppText style={styles.time}>{time}</AppText><AppText style={styles.hint}>{available ? `${t('Group capacity', 'Sức chứa')}: ${item.capacity}` : t('Unavailable', 'Không khả dụng')}</AppText></View>
          {!available && <AppText style={styles.unavailable}>{t('Unavailable', 'Không khả dụng')}</AppText>}
        </Pressable>;
      })}
    </View>
    <View style={styles.guests}>
      <View style={styles.slotCopy}><AppText style={styles.time}>{t('Guests', 'Số lượng khách')}</AppText><AppText style={styles.hint}>{capacity === undefined ? t('Select a time first', 'Chọn giờ trước') : `${t('Capacity', 'Sức chứa')}: ${capacity}`}</AppText></View>
      <View style={styles.stepper}>
        <IconButton icon={Minus} label={t('Fewer guests', 'Giảm số khách')} style={styles.stepButton} size={14} disabled={disabled || quantity <= 1} onPress={() => onQuantityChange(quantity - 1)} />
        <AppText style={styles.quantity}>{quantity}</AppText>
        <IconButton icon={Plus} label={t('More guests', 'Tăng số khách')} style={styles.stepButton} size={14} disabled={disabled || capacity === undefined || quantity >= capacity} onPress={() => onQuantityChange(quantity + 1)} />
      </View>
    </View>
  </>;
}

const styles = StyleSheet.create({
  label: { fontFamily: theme.entry.medium, fontSize: 11, lineHeight: 16.5, color: theme.entry.text }, date: { fontFamily: theme.entry.semibold, fontSize: 12, lineHeight: 18, color: theme.entry.deep },
  slots: { gap: 8 }, slot: { flexDirection: 'row', alignItems: 'center', gap: 9, minHeight: 60, padding: 12, borderWidth: 2, borderColor: '#dadad766', borderRadius: 8 }, selectedSlot: { borderColor: theme.entry.deep }, disabledSlot: { backgroundColor: theme.entry.surface },
  radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 1, borderColor: '#aab3ac', alignItems: 'center', justifyContent: 'center' }, checkedRadio: { backgroundColor: theme.entry.deep, borderColor: theme.entry.deep }, radioDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#fff' },
  slotCopy: { flex: 1, minWidth: 0, gap: 2 }, time: { fontFamily: theme.entry.semibold, fontSize: 12, lineHeight: 16, color: theme.entry.ink }, hint: { fontSize: 11, lineHeight: 17, color: theme.entry.text }, unavailable: { flexShrink: 1, maxWidth: '30%', fontSize: 10, lineHeight: 15, color: theme.entry.error, backgroundColor: '#ffdad880', paddingHorizontal: 5, borderRadius: 4 },
  guests: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, borderTopWidth: 1, borderTopColor: theme.entry.border, paddingTop: 12 }, stepper: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: theme.entry.border, borderRadius: 6 }, stepButton: { minWidth: 34, minHeight: 44, width: 34, height: 44 }, quantity: { minWidth: 30, textAlign: 'center', fontFamily: theme.entry.semibold, fontSize: 12, lineHeight: 18 },
});
