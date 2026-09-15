import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Check from 'lucide-react-native/icons/check';
import Clock from 'lucide-react-native/icons/clock';
import CircleX from 'lucide-react-native/icons/circle-x';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import UserRound from 'lucide-react-native/icons/user-round';
import MapPin from 'lucide-react-native/icons/map-pin';
import Info from 'lucide-react-native/icons/info';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText, Button, Feedback, Loading } from '../../components/ui';
import { Icon } from '../../components/ui/icon';
import { LocationMap } from '../../components/ui/location-map';
import { formatMoney } from '../../components/ui/catalog';
import { openLogin } from '../../navigation/backstack';
import { useSession } from '../../providers/session';
import { usePreferences, useTranslation } from '../../providers/preferences';
import { theme } from '../../theme/tokens';
import { scheduleDate, scheduleTime } from '../catalog/schedule-model';
import { RemotePhoto } from '../catalog/discovery-components';
import { localized } from '../missions/content';
import { BookingFact, BookingSheet, bookingStyles as s } from './components';
import { useBookingRecord } from './use-booking-record';
import { bookingContent } from './booking-content';

export function BookingConfirmationScreen() {
  const params = useLocalSearchParams<{ bookingId?: string }>();
  const id = typeof params.bookingId === 'string' ? params.bookingId : '';
  const { status } = useSession();
  const { language } = usePreferences();
  const t = useTranslation();
  const { booking, occurrence, experience, account, sample, allowed } = useBookingRecord(id);
  const [map, setMap] = useState(false);
  const extra = experience.data ? bookingContent(experience.data.id) : null;
  const confirmed = booking.data?.status === 'CONFIRMED';
  const pending = booking.data?.status === 'PENDING';
  const completed = booking.data?.status === 'COMPLETED';
  return <SafeAreaView style={s.screen}><View style={s.frame}><ScrollView contentContainerStyle={styles.content}>
    {!id && <Feedback title={t('Booking not found', 'Không tìm thấy đặt chỗ')} />}
    {!sample && status !== 'authenticated' && <Feedback title={t('Log in required', 'Cần đăng nhập')} retry={() => openLogin('/checkout/confirmation?bookingId=' + encodeURIComponent(id))} />}
    {sample && !allowed && <Feedback title={t('Sample bookings unavailable', 'Đặt chỗ mẫu chưa khả dụng')} />}
    {account.isError && !sample && <Feedback title={t('Unable to verify account', 'Không xác minh được tài khoản')} retry={() => { void account.refetch(); }} />}
    {!!id && (allowed && booking.isPending || !sample && status === 'authenticated' && account.isPending) && <Loading />}
    {booking.isError && <Feedback title={t('Unable to open booking', 'Không mở được đặt chỗ')} retry={() => { void booking.refetch(); }} />}
    {booking.data && allowed && !booking.isError && <>
      {sample && <AppText style={s.sample}>{t('Sample booking · No payment or real reservation', 'Đặt chỗ mô phỏng · Không thu tiền hoặc giữ chỗ thật')}</AppText>}
      <View style={[styles.success, !confirmed && styles.neutral]} accessibilityLabel={confirmed ? t('Booking confirmed', 'Đã xác nhận đặt chỗ') : t('Booking status', 'Trạng thái đặt chỗ')}><Icon icon={confirmed || completed ? Check : pending ? Clock : CircleX} size={48} color={theme.entry.forest} /></View>
      <View style={styles.headline}><AppText accessibilityRole="header" style={styles.title}>{confirmed ? t('Experience Confirmed', 'Đã xác nhận trải nghiệm') : pending ? t('Booking Pending', 'Đặt chỗ đang chờ xử lý') : completed ? t('Booking Completed', 'Đặt chỗ đã hoàn thành') : t('Booking Cancelled', 'Đặt chỗ đã hủy')}</AppText>
        <AppText style={styles.subtitle}>{confirmed ? t('Your booking is recorded. Keep the reference below for your visit.', 'Đặt chỗ đã được ghi nhận. Giữ mã bên dưới cho chuyến đi.') : pending ? t('Your booking is awaiting confirmation. Check its status before making another booking.', 'Đặt chỗ đang chờ xác nhận. Kiểm tra trạng thái trước khi đặt lại.') : completed ? t('This booking is marked as completed.', 'Đặt chỗ này được ghi nhận là đã hoàn thành.') : t('This booking is no longer confirmed.', 'Đặt chỗ này không còn được xác nhận.')}</AppText>
      </View>
      <View style={styles.details}>
        <AppText selectable style={s.small}>{t('Booking reference', 'Mã đặt chỗ')}: {booking.data.id}</AppText>
        <BookingFact icon={CalendarDays} label={t('DATE & TIME', 'NGÀY & GIỜ')}>
          {occurrence.data ? <><AppText style={s.copy}>{scheduleDate(occurrence.data.startsAt, language)}</AppText><AppText style={s.copy}>{scheduleTime(occurrence.data.startsAt, language)} - {scheduleTime(occurrence.data.endsAt, language)} (UTC+7)</AppText></> : occurrence.isError ? <Feedback title={t('Schedule unavailable', 'Chưa có thông tin lịch')} retrySize="compact" retry={() => { void occurrence.refetch(); }} /> : <Loading />}
        </BookingFact>
        <BookingFact icon={UserRound} label={t('HOST', 'HOST')}>
          {extra ? <><View style={s.row}><RemotePhoto uri={extra.hostImageUrl} label={localized(extra.hostName, language)} style={styles.avatar} /><View style={s.flex}><AppText style={s.copy}>{localized(extra.hostName, language)}</AppText><AppText style={s.small}>{t('Local farming host', 'Host nông nghiệp địa phương')}</AppText></View></View><AppText style={s.sample}>{t('Sample host details', 'Thông tin host minh họa')}</AppText></> : <AppText style={s.copy}>{t('Host details not provided.', 'Chưa có thông tin host.')}</AppText>}
        </BookingFact>
        <BookingFact icon={MapPin} label={t('MEETING POINT', 'ĐIỂM HẸN')}><AppText style={s.copy}>{t('Confirm the meeting point with your host.', 'Xác nhận điểm hẹn với host.')}</AppText>{extra && <Button title={t('View reference map', 'Xem bản đồ tham khảo')} secondary size="compact" onPress={() => setMap(true)} />}</BookingFact>
        <AppText style={s.strong}>{booking.data.quantity} {t('guests', 'khách')} · {formatMoney(booking.data.totalAmount, booking.data.currency, language)}</AppText>
      </View>
      <View style={styles.notice}><Icon icon={Info} size={20} /><View style={s.flex}><AppText style={s.label}>{t('WHAT HAPPENS NEXT', 'BƯỚC TIẾP THEO')}</AppText><AppText style={s.copy}>{t('Reopen your booking details any time from My Bookings. Confirm arrival arrangements with your host before travelling.', 'Mở lại chi tiết trong Đặt chỗ của tôi. Xác nhận việc đón tiếp với host trước khi di chuyển.')}</AppText></View></View>
      {experience.isError && <Feedback title={t('Experience details unavailable', 'Không tải được thông tin trải nghiệm')} retrySize="compact" retry={() => { void experience.refetch(); }} />}
      <Button title={t('View booking detail', 'Xem chi tiết đặt chỗ')} secondary style={s.button} textStyle={s.buttonText} onPress={() => router.replace({ pathname: '/bookings/[id]', params: { id } })} />
      <Button title={t('My bookings', 'Đặt chỗ của tôi')} secondary style={s.button} textStyle={s.buttonText} onPress={() => router.replace('/bookings')} />
    </>}
    <Button title={t('Return to Journal', 'Về nhật ký')} style={s.button} textStyle={s.buttonText} onPress={() => router.replace('/')} />
  </ScrollView></View>
    <BookingSheet title={t('Reference Map', 'Bản đồ tham khảo')} visible={map} onClose={() => setMap(false)}><LocationMap query={extra?.mapSearch} label={extra ? localized(extra.area, language) : ''} sample /></BookingSheet>
  </SafeAreaView>;
}
const styles = StyleSheet.create({
  content: { padding: 20, paddingTop: 32, gap: 12 }, success: { width: 96, height: 96, borderRadius: 48, backgroundColor: theme.entry.mint, alignSelf: 'center', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }, neutral: { backgroundColor: theme.entry.surface },
  headline: { alignItems: 'center', gap: 12, marginBottom: 20 }, title: { fontFamily: 'SourceSerif4_600SemiBold', fontSize: 24, lineHeight: 32, color: theme.entry.forest, textAlign: 'center' }, subtitle: { maxWidth: 280, textAlign: 'center', fontSize: 16, lineHeight: 28, color: theme.entry.text },
  details: { borderWidth: 1, borderColor: theme.entry.border, borderRadius: 8, paddingHorizontal: 24, paddingVertical: 16, gap: 24, marginBottom: 20 }, avatar: { width: 40, height: 40, borderRadius: 20 },
  notice: { padding: 16, backgroundColor: theme.entry.surface, borderRadius: 8, flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 20 },
});
