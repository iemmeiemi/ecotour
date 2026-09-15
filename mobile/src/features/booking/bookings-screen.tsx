import { ScrollView, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText, Button, Feedback, Loading } from '../../components/ui';
import { HeaderBar, PriceRow, StatusBadge, formatDateTime } from '../../components/ui/catalog';
import { openLogin } from '../../navigation/backstack';
import { useSession } from '../../providers/session';
import { useTranslation } from '../../providers/preferences';
import { bookingStyles as s } from './components';
import { listSampleBookings, sampleBookingEnabled, sampleExperienceId, sampleHostBookingId } from './sample-booking-adapter';
import { useTravelerBookings } from './use-traveler-bookings';

export function BookingsScreen() {
  const { status } = useSession();
  const t = useTranslation();
  const { account, query } = useTravelerBookings();
  const samples = useQuery({ queryKey: ['sample', 'bookings'], enabled: sampleBookingEnabled(), queryFn: listSampleBookings });
  return <SafeAreaView style={s.screen}><View style={s.frame}><HeaderBar title={t('My Bookings', 'Đặt chỗ của tôi')} />
    <ScrollView contentContainerStyle={s.content}>
      {status !== 'authenticated' ? <Feedback title={t('Log in required', 'Cần đăng nhập')} retry={() => openLogin('/bookings')} /> : <>
        {(account.isPending || !!account.data && query.isPending) && <Loading />}
        {account.isError && <Feedback title={t('Unable to load account', 'Không tải được tài khoản')} retry={() => { void account.refetch(); }} />}
        {query.isError && <Feedback title={t('Unable to load bookings', 'Không tải được đặt chỗ')} retry={() => { void query.refetch(); }} />}
        {query.isSuccess && !query.data.length && <Feedback title={t('No bookings yet', 'Chưa có đặt chỗ')} />}
        {query.data?.map(item => <View key={item.id} style={s.panel}><View style={s.row}><StatusBadge label={item.status} tone={item.status === 'CONFIRMED' ? 'success' : 'neutral'} /><AppText style={s.small}>#{item.id.slice(0, 8)}</AppText></View><AppText style={s.copy}>{formatDateTime(item.bookedAt)}</AppText><PriceRow label={item.quantity + ' ' + t('guests', 'khách')} amount={item.totalAmount} currency={item.currency} /><Button title={t('Open booking', 'Mở đặt chỗ')} style={s.button} textStyle={s.buttonText} onPress={() => router.push({ pathname: '/bookings/[id]', params: { id: item.id } })} /></View>)}
      </>}
      {sampleBookingEnabled() && <View style={s.section}>
        <AppText style={s.sample}>{t('Sample bookings · This device only', 'Đặt chỗ mô phỏng · Chỉ trên thiết bị này')}</AppText>
        <Button title={t('Try sample checkout', 'Thử checkout mô phỏng')} secondary style={s.button} textStyle={s.buttonText} onPress={() => router.push({ pathname: '/checkout/[experienceId]', params: { experienceId: sampleExperienceId, occurrenceId: 'sample-coffee-sep-22', quantity: '2' } })} />
        <Button title={t('View sample host booking', 'Xem đặt chỗ Host mẫu')} secondary style={s.button} textStyle={s.buttonText} onPress={() => router.push({ pathname: '/host/bookings/[id]', params: { id: sampleHostBookingId } })} />
        {samples.isError && <Feedback title={t('Unable to load sample bookings', 'Không tải được đặt chỗ mẫu')} retry={() => { void samples.refetch(); }} />}
        {samples.data?.map(({ booking }) => <View style={s.panel} key={booking.id}><AppText style={s.sample}>{t('Sample confirmation', 'Xác nhận mô phỏng')}</AppText><PriceRow label={booking.quantity + ' ' + t('guests', 'khách')} amount={booking.totalAmount} currency={booking.currency} /><Button title={t('Open sample booking', 'Mở đặt chỗ mô phỏng')} secondary style={s.button} textStyle={s.buttonText} onPress={() => router.push({ pathname: '/bookings/[id]', params: { id: booking.id } })} /></View>)}
      </View>}
    </ScrollView>
  </View></SafeAreaView>;
}
