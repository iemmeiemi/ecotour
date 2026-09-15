import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import UserRound from 'lucide-react-native/icons/user-round';
import Mail from 'lucide-react-native/icons/mail';
import Phone from 'lucide-react-native/icons/phone';
import MapPin from 'lucide-react-native/icons/map-pin';
import UsersRound from 'lucide-react-native/icons/users-round';
import ArrowUpRight from 'lucide-react-native/icons/arrow-up-right';
import ChevronDown from 'lucide-react-native/icons/chevron-down';
import Check from 'lucide-react-native/icons/check';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText, Button, Feedback, Input, Loading } from '../../components/ui';
import { Icon } from '../../components/ui/icon';
import { ConnectivityNotice } from '../../components/ui/connectivity';
import { HeaderBar, PriceRow, StickyActionBar, formatMoney } from '../../components/ui/catalog';
import { openLogin } from '../../navigation/backstack';
import { useRuntime, useSession } from '../../providers/session';
import { usePreferences, useTranslation } from '../../providers/preferences';
import { ApiError, errorMessage } from '../../services/api/errors';
import { theme } from '../../theme/tokens';
import { parseQuantity, scheduleDate, scheduleDay, scheduleTime, upcomingSchedules, validBookingSelection } from '../catalog/schedule-model';
import { useExperienceSelection } from '../catalog/use-experience-selection';
import { ExperienceSchedule } from '../catalog/experience-schedule';
import { RemotePhoto } from '../catalog/discovery-components';
import { localized } from '../missions/content';
import { BookingHeading, BookingSheet, bookingStyles as s } from './components';
import { bookingContent } from './booking-content';
import { useBookingAccount } from './use-booking-record';
import { sampleBookingAdapter, sampleBookingEnabled, sampleContact, sampleExperienceId, validateContact, type BookingContact } from './sample-booking-adapter';

export function CheckoutScreen() {
  const params = useLocalSearchParams<{ experienceId?: string; occurrenceId?: string; quantity?: string }>();
  const id = typeof params.experienceId === 'string' ? params.experienceId : '';
  if (id === sampleExperienceId && !sampleBookingEnabled()) return <SafeAreaView style={s.screen}><HeaderBar title="Review Booking" /><Feedback title="Sample bookings unavailable" /></SafeAreaView>;
  return <Checkout key={`${id}:${params.occurrenceId ?? ''}:${params.quantity ?? ''}`} id={id} initialOccurrence={params.occurrenceId} initialQuantity={params.quantity} />;
}
function Checkout({ id, initialOccurrence, initialQuantity }: { id: string; initialOccurrence?: string; initialQuantity?: string }) {
  const sample = id === sampleExperienceId;
  const { api } = useRuntime();
  const source = sample ? sampleBookingAdapter : api;
  const prefix = sample ? 'sample' : 'public';
  const { status, session } = useSession();
  const { language } = usePreferences();
  const t = useTranslation();
  const cache = useQueryClient();
  const account = useBookingAccount(!sample);
  const [quantity, setQuantity] = useState(parseQuantity(initialQuantity));
  const [occurrenceId, setOccurrenceId] = useState(initialOccurrence ?? '');
  const [day, setDay] = useState('');
  const [editing, setEditing] = useState(false);
  const [policy, setPolicy] = useState(false);
  const [consent, setConsent] = useState(false);
  const [contact, setContact] = useState<BookingContact>({ ...sampleContact });
  const [errors, setErrors] = useState<Partial<Record<keyof BookingContact, string>>>({});
  const [validation, setValidation] = useState('');
  const [unresolved, setUnresolved] = useState(false);
  const locked = useRef(false);
  const submitted = useRef(false);
  const experience = useQuery({ queryKey: [prefix, 'experiences', id], enabled: !!id, queryFn: ({ signal }) => source.experience(id, signal) });
  const occurrences = useQuery({ queryKey: [prefix, 'experiences', id, 'occurrences'], enabled: !!id, queryFn: ({ signal }) => source.occurrences(id, signal) });
  const schedules = upcomingSchedules(occurrences.data ?? [], id);
  const selected = schedules.find(item => item.id === occurrenceId);
  const activeDay = day || (selected ? scheduleDay(selected.startsAt) : '');
  const selection = useExperienceSelection(id, occurrenceId, quantity, !!selected, sample ? sampleBookingAdapter : undefined);
  const unitPrice = selection.data?.experience.price ?? experience.data?.price ?? 0;
  const currency = selection.data?.experience.currency ?? experience.data?.currency ?? 'VND';
  const total = unitPrice * quantity;
  const extra = bookingContent(id);
  const valid = !!selected && !!selection.data && validBookingSelection(selection.data.experience, selection.data.occurrence, quantity);
  const unavailable = !valid || selection.isFetching || selection.isError || occurrences.isError || occurrences.isFetching || experience.isError || unresolved;
  const next = '/checkout/' + encodeURIComponent(id) + '?' + new URLSearchParams({ ...(occurrenceId ? { occurrenceId } : {}), quantity: String(quantity) });
  const mutation = useMutation({ retry: false, networkMode: 'always', mutationFn: async () => {
    submitted.current = false;
    const fresh = await selection.refetch();
    if (fresh.isError || !fresh.data) throw fresh.error ?? new Error(t('Unable to refresh availability.', 'Không kiểm tra được lịch trống.'));
    if (!validBookingSelection(fresh.data.experience, fresh.data.occurrence, quantity)) throw new Error(t('This schedule or guest count is no longer available. Please change your selection.', 'Lịch hoặc số khách không còn khả dụng. Hãy đổi lựa chọn.'));
    if (fresh.data.experience.price !== unitPrice || fresh.data.experience.currency !== currency) throw new Error(t('The price has changed. Review the updated total and confirm again.', 'Giá đã thay đổi. Kiểm tra lại tổng tiền trước khi xác nhận.'));
    if (sample) return sampleBookingAdapter.create(occurrenceId, quantity, contact);
    const token = session.getToken();
    if (!token) throw new ApiError('unauthorized', 'Please log in.');
    submitted.current = true;
    return api.createBooking(token, occurrenceId, { quantity });
  }, onSuccess: booking => {
    void cache.invalidateQueries({ queryKey: sample ? ['sample', 'bookings'] : ['private'] });
    router.replace({ pathname: '/checkout/confirmation', params: { bookingId: booking.id } });
  }, onError: error => {
    if (submitted.current && (!(error instanceof ApiError) || ['network', 'timeout', 'server', 'contract'].includes(error.kind))) setUnresolved(true);
  }, onSettled: () => { locked.current = false; } });
  function submit() {
    if (locked.current || unavailable) return;
    if (sample) {
      const nextErrors = validateContact(contact); setErrors(nextErrors);
      if (Object.keys(nextErrors).length || !consent) { setValidation(t('Check the contact fields and acknowledge the sample booking.', 'Kiểm tra thông tin liên hệ và xác nhận đây là đặt chỗ mô phỏng.')); return; }
    }
    setValidation(''); locked.current = true; mutation.mutate();
  }
  const field = (key: keyof BookingContact, value: string) => { setContact(current => ({ ...current, [key]: value })); setErrors(current => ({ ...current, [key]: undefined })); setValidation(''); };
  return <SafeAreaView style={s.screen}><View style={s.frame}>
    <HeaderBar title={t('Review Booking', 'Kiểm tra đặt chỗ')} actionSize={44} action={<View style={styles.accountIcon}><Icon icon={UserRound} size={14} color="#fff" /></View>} />
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
        <ConnectivityNotice />
        {sample && <View style={s.notice}><AppText style={s.sample}>{t('Sample checkout · No payment or real booking', 'Checkout mô phỏng · Không thu tiền hoặc đặt chỗ thật')}</AppText><AppText style={s.small}>{t('Use test contact details only. Saved on this device.', 'Chỉ nhập thông tin thử nghiệm. Lưu trên thiết bị này.')}</AppText></View>}
        {!id ? <Feedback title={t('Experience not found', 'Không tìm thấy trải nghiệm')} /> : (experience.isPending || occurrences.isPending) && <Loading />}
        {experience.isError && <Feedback title={t('Unable to load checkout', 'Không tải được checkout')} retrySize="compact" retry={() => { void experience.refetch(); }} />}
        {occurrences.isError && <Feedback title={t('Unable to refresh availability', 'Không cập nhật được lịch trống')} retrySize="compact" retry={() => { void occurrences.refetch(); }} />}
        {experience.data && <>
          <View style={s.section}>
            <View style={styles.summary}><RemotePhoto uri={extra?.imageUrl} label={experience.data.title} style={styles.photo} /><View style={s.flex}>
              <AppText style={s.small}>{t('FARM EXPERIENCE', 'TRẢI NGHIỆM NÔNG TRẠI')}</AppText><AppText style={s.title}>{experience.data.title}</AppText>
              {extra && <><View style={styles.meta}><Icon icon={UserRound} size={12} /><AppText style={s.copy}>{localized(extra.hostName, language)}</AppText></View><View style={styles.meta}><Icon icon={MapPin} size={12} /><AppText style={[s.copy, styles.flex]}>{localized(extra.spotName, language)}</AppText></View><AppText style={s.sample}>{t('Sample host, location and photo', 'Host, địa điểm và ảnh minh họa')}</AppText></>}
            </View></View>
            <View style={s.notice}>
              <View style={styles.meta}><Icon icon={CalendarDays} size={16} /><AppText style={[s.strong, styles.flex]}>{selected ? scheduleDate(selected.startsAt, language) + ' · ' + scheduleTime(selected.startsAt, language) + ' - ' + scheduleTime(selected.endsAt, language) : t('Select a schedule', 'Chọn lịch diễn ra')}</AppText></View>
              <View style={s.row}><Icon icon={UsersRound} size={16} /><AppText style={[s.copy, styles.flex]}>{quantity} {t('participants', 'khách')}</AppText><Button title={t('Change date / guests', 'Đổi ngày / số khách')} secondary style={styles.change} textStyle={s.buttonText} disabled={mutation.isPending || unresolved} onPress={() => setEditing(true)} trailing={<Icon icon={ArrowUpRight} size={12} />} /></View>
            </View>
            {occurrenceId && !selected && <Feedback title={t('Your selected schedule is no longer available', 'Lịch đã chọn không còn khả dụng')} />}
            {selection.isFetching && <Loading message={t('Refreshing price and availability...', 'Đang cập nhật giá và lịch trống...')} />}
            {selection.isError && <Feedback title={t('Unable to refresh selection', 'Không cập nhật được lựa chọn')} retrySize="compact" retry={() => { void selection.refetch(); }} />}
            {selected && selection.isSuccess && !valid && <AppText style={styles.error}>{t('Choose another schedule or reduce the guest count.', 'Chọn lịch khác hoặc giảm số khách.')}</AppText>}
          </View>
          <View style={s.section}><BookingHeading title={t('Contact Information', 'Thông tin liên hệ')} />
            {!sample && account.isError && <Feedback title={t('Unable to load contact information', 'Không tải được thông tin liên hệ')} retrySize="compact" retry={() => { void account.refetch(); }} />}
            <Input label={t('PRIMARY GUEST FULL NAME', 'HỌ TÊN KHÁCH ĐẠI DIỆN')} value={sample ? contact.name : account.data?.displayName ?? ''} editable={sample && !mutation.isPending} onChangeText={value => field('name', value)} error={errors.name} maxLength={100} autoComplete="name" labelStyle={s.label} controlStyle={styles.inputControl} style={styles.input} leading={<Icon icon={UserRound} size={17} />} />
            <Input label={t('EMAIL ADDRESS', 'ĐỊA CHỈ EMAIL')} value={sample ? contact.email : account.data?.email ?? ''} editable={sample && !mutation.isPending} onChangeText={value => field('email', value)} error={errors.email} maxLength={254} keyboardType="email-address" autoCapitalize="none" autoComplete="email" labelStyle={s.label} controlStyle={styles.inputControl} style={styles.input} leading={<Icon icon={Mail} size={17} />} />
            <Input label={t('PHONE NUMBER', 'SỐ ĐIỆN THOẠI')} value={sample ? contact.phone : ''} placeholder={sample ? '+84 ...' : t('Not available yet', 'Chưa hỗ trợ')} editable={sample && !mutation.isPending} onChangeText={value => field('phone', value)} error={errors.phone} maxLength={24} keyboardType="phone-pad" autoComplete="tel" labelStyle={s.label} controlStyle={styles.inputControl} style={styles.input} leading={<Icon icon={Phone} size={17} />} />
            <Input label={t('NOTE', 'GHI CHÚ')} value={sample ? contact.note : ''} placeholder={sample ? t('Dietary needs or other requests...', 'Nhu cầu ăn uống hoặc yêu cầu khác...') : t('Not available yet', 'Chưa hỗ trợ')} editable={sample && !mutation.isPending} onChangeText={value => field('note', value)} error={errors.note} maxLength={500} multiline textAlignVertical="top" labelStyle={s.label} controlStyle={styles.inputControl} style={[styles.input, styles.note]} />
            {!sample && <AppText style={s.small}>{t('Bookings use your signed-in account. Phone numbers and notes are not collected yet.', 'Đặt chỗ dùng tài khoản đăng nhập. Hiện chưa tiếp nhận số điện thoại và ghi chú.')}</AppText>}
          </View>
          <View style={s.section}><BookingHeading title={t('Payment Summary', 'Tổng tiền')} /><PriceRow label={formatMoney(unitPrice, currency, language) + ' × ' + quantity} amount={total} currency={currency} /><View style={s.divider} /><PriceRow label={t('Total', 'Tổng cộng')} amount={total} currency={currency} /><AppText style={s.copy}>{sample ? t('Simulated confirmation only. No money is charged.', 'Chỉ mô phỏng xác nhận. Không thu tiền.') : t('Online payment is not available. Confirming this booking does not take a payment.', 'Chưa hỗ trợ thanh toán trực tuyến. Xác nhận đặt chỗ không thu tiền.')}</AppText></View>
          <View style={s.section}><Pressable accessibilityRole="button" accessibilityState={{ expanded: policy }} onPress={() => setPolicy(value => !value)} style={styles.policy}><AppText style={[s.strong, styles.flex]}>{t('Cancellation & Reschedule Policy', 'Chính sách hủy và đổi lịch')}</AppText><Icon icon={ChevronDown} size={16} /></Pressable>{policy && <AppText style={s.copy}>{t('Cancellation terms and rescheduling are not available in the app yet. No refund deadline is provided.', 'Ứng dụng chưa cung cấp điều khoản hủy hoặc đổi lịch. Chưa có thời hạn hoàn tiền.')}</AppText>}</View>
          {sample && <Pressable accessibilityRole="checkbox" accessibilityLabel={t('Acknowledge sample booking', 'Xác nhận đặt chỗ mô phỏng')} accessibilityState={{ checked: consent, disabled: mutation.isPending }} disabled={mutation.isPending} onPress={() => setConsent(value => !value)} style={styles.consent}><View style={[styles.check, consent && styles.checked]}>{consent && <Icon icon={Check} size={16} color="#fff" />}</View><AppText style={[s.copy, styles.flex]}>{t('I understand this is a sample booking and no payment will be taken.', 'Tôi hiểu đây là đặt chỗ mô phỏng và không thu tiền.')}</AppText></Pressable>}
          {!!validation && <AppText accessibilityRole="alert" style={styles.error}>{validation}</AppText>}
          {mutation.isError && !unresolved && <Feedback title={t('Checkout was not completed', 'Chưa hoàn tất đặt chỗ')} message={errorMessage(mutation.error)} />}
          {unresolved && <View style={s.section}><Feedback title="Booking status needs checking" message={t('The request may have reached the server. Check My Bookings before trying again.', 'Yêu cầu có thể đã tới máy chủ. Kiểm tra Đặt chỗ của tôi trước khi thử lại.')} /><Button title="Check My Bookings" onPress={() => router.push('/bookings')} /></View>}
        </>}
      </ScrollView>
      {experience.data && <StickyActionBar style={styles.footer}><View style={s.flex}><AppText style={s.small}>{t('Total amount', 'Tổng tiền')}</AppText><AppText style={styles.total}>{valid && !selection.isFetching ? formatMoney(total, currency, language) : '--'}</AppText></View>
        {!sample && status !== 'authenticated' ? <Button title="Log in to continue" onPress={() => openLogin(next)} style={styles.submit} textStyle={s.buttonText} /> : <Button title={sample ? t('Confirm sample', 'Xác nhận mẫu') : t('Confirm booking', 'Xác nhận đặt chỗ')} disabled={unavailable || mutation.isPending} loading={mutation.isPending} onPress={submit} style={styles.submit} textStyle={s.buttonText} trailing={<Icon icon={ArrowUpRight} size={14} color="#fff" />} />}
      </StickyActionBar>}
    </KeyboardAvoidingView>
    <BookingSheet title={t('Date & Guests', 'Ngày & Số khách')} visible={editing} onClose={() => setEditing(false)}>
      <AppText style={s.small}>{t('Vietnam time (UTC+7)', 'Giờ Việt Nam (UTC+7)')}</AppText>
      {!schedules.length && <Feedback title={t('No available schedules', 'Chưa có lịch khả dụng')} retrySize="compact" retry={() => { void occurrences.refetch(); }} />}
      <ExperienceSchedule schedules={schedules} date={activeDay} occurrenceId={occurrenceId} quantity={quantity} capacity={selection.data?.occurrence.capacity ?? selected?.capacity} disabled={mutation.isPending || unresolved || occurrences.isFetching || occurrences.isError}
        onDateChange={value => { if (value !== activeDay) { setDay(value); setOccurrenceId(''); } }} onOccurrenceChange={setOccurrenceId} onQuantityChange={setQuantity} />
      <Button title={t('Done', 'Xong')} onPress={() => setEditing(false)} style={s.button} textStyle={s.buttonText} />
    </BookingSheet>
  </View></SafeAreaView>;
}
const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 }, accountIcon: { width: 32, height: 32, borderRadius: 16, backgroundColor: theme.entry.deep, alignItems: 'center', justifyContent: 'center' },
  summary: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' }, photo: { width: 80, height: 80, borderRadius: 8 }, meta: { flexDirection: 'row', gap: 4, alignItems: 'center' },
  change: { minHeight: 34, paddingVertical: 8, paddingHorizontal: 4, borderWidth: 0, backgroundColor: 'transparent', maxWidth: '60%' },
  inputControl: { backgroundColor: theme.entry.surface, borderWidth: 1, borderColor: '#6b7280', borderRadius: 8, paddingLeft: 12 }, input: { minHeight: 48, borderWidth: 0, backgroundColor: 'transparent', paddingHorizontal: 12, paddingVertical: 12, fontSize: 16, lineHeight: 22 }, note: { minHeight: 80 },
  policy: { flexDirection: 'row', gap: 8, alignItems: 'center', minHeight: 48, paddingVertical: 12 }, consent: { flexDirection: 'row', gap: 12, minHeight: 44, alignItems: 'flex-start' }, check: { width: 24, height: 24, borderRadius: 4, borderWidth: 1, borderColor: theme.entry.deep, alignItems: 'center', justifyContent: 'center' }, checked: { backgroundColor: theme.entry.deep },
  error: { fontSize: 12, lineHeight: 18, color: theme.entry.error }, footer: { flexDirection: 'row', gap: 12, alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12, flexWrap: 'wrap' }, total: { fontFamily: theme.entry.bold, color: theme.entry.deep, fontSize: 22, lineHeight: 30 }, submit: { minHeight: 48, maxWidth: '56%', paddingVertical: 12, paddingHorizontal: 20, borderRadius: 8 },
});
