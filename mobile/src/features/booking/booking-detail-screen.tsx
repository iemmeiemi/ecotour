import { ScrollView, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import UsersRound from 'lucide-react-native/icons/users-round';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText, Button, Feedback, Loading } from '../../components/ui';
import { HeaderBar, PriceRow, StatusBadge } from '../../components/ui/catalog';
import { openLogin } from '../../navigation/backstack';
import { useSession } from '../../providers/session';
import { usePreferences, useTranslation } from '../../providers/preferences';
import { scheduleDate, scheduleTime } from '../catalog/schedule-model';
import { useBookingRecord } from './use-booking-record';
import { sampleBookingAdapter } from './sample-booking-adapter';
import { BookingFact, bookingStyles as s } from './components';

export function BookingDetailScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const id = typeof params.id === 'string' ? params.id : '';
  const { status } = useSession();
  const { language } = usePreferences();
  const t = useTranslation();
  const { booking, occurrence, experience, account, sample, allowed } = useBookingRecord(id);
  const preview = useQuery({ queryKey: ['sample', 'booking-contact', id], enabled: sample && allowed && !!booking.data, queryFn: () => sampleBookingAdapter.booking(id) });
  return <SafeAreaView style={s.screen}><View style={s.frame}>
    <HeaderBar title={t('Booking Detail', 'Chi tiết đặt chỗ')} actionSize={44} onBack={() => router.canGoBack() ? router.back() : router.replace('/bookings')} />
    <ScrollView contentContainerStyle={s.content}>
      {!id && <Feedback title={t('Booking not found', 'Không tìm thấy đặt chỗ')} />}
      {!sample && status !== 'authenticated' && <Feedback title={t('Log in required', 'Cần đăng nhập')} retry={() => openLogin('/bookings/' + encodeURIComponent(id))} />}
      {sample && !allowed && <Feedback title={t('Sample bookings unavailable', 'Đặt chỗ mẫu chưa khả dụng')} />}
      {account.isError && !sample && <Feedback title={t('Unable to verify account', 'Không xác minh được tài khoản')} retry={() => { void account.refetch(); }} />}
      {!!id && (allowed && booking.isPending || !sample && status === 'authenticated' && account.isPending) && <Loading />}
      {booking.isError && <Feedback title={t('Unable to load booking', 'Không tải được đặt chỗ')} retry={() => { void booking.refetch(); }} />}
      {booking.data && allowed && <>
        {sample && <AppText style={s.sample}>{t('Sample booking · No payment or real reservation', 'Đặt chỗ mô phỏng · Không thu tiền hoặc giữ chỗ thật')}</AppText>}
        <View style={s.row}><StatusBadge label={booking.data.status} tone={booking.data.status === 'CONFIRMED' ? 'success' : 'neutral'} /></View>
        <AppText selectable style={s.small}>{booking.data.id}</AppText><AppText style={s.title}>{experience.data?.title ?? t('Experience booking', 'Đặt trải nghiệm')}</AppText>
        {occurrence.data && <BookingFact icon={CalendarDays} label={t('SCHEDULE', 'LỊCH DIỄN RA')}><AppText style={s.copy}>{scheduleDate(occurrence.data.startsAt, language)}</AppText><AppText style={s.copy}>{scheduleTime(occurrence.data.startsAt, language)} - {scheduleTime(occurrence.data.endsAt, language)} (UTC+7)</AppText></BookingFact>}
        <BookingFact icon={UsersRound} label={t('GUESTS', 'SỐ KHÁCH')}><AppText style={s.strong}>{booking.data.quantity}</AppText></BookingFact>
        <View style={s.section}><PriceRow label={t('Unit price', 'Đơn giá')} amount={booking.data.unitPrice} currency={booking.data.currency} /><PriceRow label={t('Discount', 'Giảm giá')} amount={booking.data.discountAmount} currency={booking.data.currency} /><PriceRow label={t('Total', 'Tổng cộng')} amount={booking.data.totalAmount} currency={booking.data.currency} /></View>
        {preview.data && <View style={s.section}><AppText style={s.label}>{t('SAMPLE CONTACT', 'LIÊN HỆ MẪU')}</AppText><AppText style={s.copy}>{preview.data.contact.name}</AppText><AppText style={s.copy}>{preview.data.contact.email}</AppText><AppText style={s.copy}>{preview.data.contact.phone}</AppText>{!!preview.data.contact.note && <AppText style={s.copy}>{preview.data.contact.note}</AppText>}</View>}
        {preview.isError && <Feedback title={t('Unable to load sample contact', 'Không tải được liên hệ mẫu')} retry={() => { void preview.refetch(); }} />}
        {occurrence.isError && <Feedback title={t('Schedule unavailable', 'Không tải được lịch')} retry={() => { void occurrence.refetch(); }} />}
        {experience.isError && <Feedback title={t('Experience unavailable', 'Không tải được trải nghiệm')} retry={() => { void experience.refetch(); }} />}
        {experience.data && !sample && <Button title={t('Open experience', 'Mở trải nghiệm')} style={s.button} textStyle={s.buttonText} onPress={() => router.push({ pathname: '/experiences/[id]', params: { id: experience.data.id } })} />}
        <Button title={t('View confirmation', 'Xem xác nhận')} secondary style={s.button} textStyle={s.buttonText} onPress={() => router.push({ pathname: '/checkout/confirmation', params: { bookingId: id } })} />
        <Button title={t('My bookings', 'Đặt chỗ của tôi')} secondary style={s.button} textStyle={s.buttonText} onPress={() => router.replace('/bookings')} />
      </>}
    </ScrollView>
  </View></SafeAreaView>;
}
