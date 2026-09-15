import { useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { useQueries, useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import Clock from 'lucide-react-native/icons/clock';
import QrCode from 'lucide-react-native/icons/qr-code';
import ArrowUpRight from 'lucide-react-native/icons/arrow-up-right';
import { AppText, Button, Feedback, Loading } from '../../components/ui';
import { Icon } from '../../components/ui/icon';
import { useRuntime, useSession } from '../../providers/session';
import { usePreferences, useTranslation } from '../../providers/preferences';
import { useTravelerBookings } from '../booking/use-traveler-bookings';
import { theme } from '../../theme/tokens';
import type { BookingDto, CollectionMissionLinkDto, ParticipationDto } from '../../services/api/dto';
import { scheduleDate, scheduleTime } from '../catalog/schedule-model';
import { errorMessage } from '../../services/api/errors';

export function collectionProgress(links: CollectionMissionLinkDto[], participations: ParticipationDto[]) {
  const missions = new Set(links.filter(item => item.missionStatus === 'PUBLISHED').map(item => item.missionId));
  const completed = new Set(participations.filter(item => item.status === 'COMPLETED' && missions.has(item.missionId)).map(item => item.missionId));
  return { completed: completed.size, total: missions.size, percent: missions.size ? Math.round(completed.size / missions.size * 100) : 0,
    started: participations.some(item => missions.has(item.missionId)) };
}
export function useJournalActivity() {
  const { api } = useRuntime(); const { session } = useSession(); const { account, query: bookings } = useTravelerBookings();
  const participations = useQuery({ queryKey: ['private', 'participations', account.data?.id], enabled: account.isSuccess,
    queryFn: async ({ signal }) => (await api.participations(session.getToken()!, signal)).filter(item => item.userId === account.data!.id) });
  return { account, bookings, participations, hasActivity: !!bookings.data?.length || !!participations.data?.length };
}
export function JournalActivity({ activity }: { activity: ReturnType<typeof useJournalActivity> }) {
  const { api } = useRuntime(); const t = useTranslation();
  const collections = useQuery({ queryKey: ['public', 'collections'], queryFn: ({ signal }) => api.collections(signal) });
  const published = collections.data?.filter(item => item.status === 'PUBLISHED') ?? [];
  const links = useQueries({ queries: published.map(item => ({ queryKey: ['public', 'collections', item.id, 'missions'], queryFn: ({ signal }: { signal: AbortSignal }) => api.collectionMissions(item.id, signal) })) });
  const visible = activity.bookings.data?.filter(item => item.status === 'CONFIRMED' || item.status === 'PENDING') ?? [];
  return <>
    {activity.bookings.isError && <Feedback title={t('Unable to load bookings', 'Không tải được booking')} retry={() => { void activity.bookings.refetch(); }} />}
    {activity.participations.isError && <Feedback title={t('Unable to load progress', 'Không tải được tiến độ')} retry={() => { void activity.participations.refetch(); }} />}
    {!!visible.length && <View style={s.section}><AppText accessibilityRole="header" style={s.heading}>{t('My Booking', 'Booking của tôi')}</AppText><View style={s.rule} />
      {visible.slice(0, 3).map(booking => <JournalBooking key={booking.id} booking={booking} participation={activity.participations.data?.find(item => item.bookingId === booking.id)} />)}
      <Button title={t('All bookings', 'Tất cả booking')} secondary style={s.button} textStyle={s.buttonText} onPress={() => router.push('/bookings')} />
    </View>}
    {activity.hasActivity && <View style={s.section}><AppText accessibilityRole="header" style={s.heading}>{t('Current Journal', 'Nhật ký hiện tại')}</AppText><View style={s.rule} />
      {activity.participations.isPending && <Loading />}
      {collections.isError && <Feedback title={t('Unable to load journeys', 'Không tải được hành trình')} retry={() => { void collections.refetch(); }} />}
      {published.map((item, index) => {
        const query = links[index]; if (!query.data || !activity.participations.data) return query.isError ? <Feedback key={item.id} title={item.name} message={t('Unable to load progress', 'Không tải được tiến độ')} retry={() => { void query.refetch(); }} /> : null;
        const progress = collectionProgress(query.data, activity.participations.data); if (!progress.started) return null;
        return <View key={item.id} style={s.collection}>
          <View style={s.row}><View style={s.flex}><AppText style={s.title}>{item.name}</AppText>{item.description && <AppText style={s.copy}>{item.description}</AppText>}</View><AppText style={s.percent}>{progress.percent}%</AppText></View>
          <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: progress.total, now: progress.completed }} accessibilityLabel={item.name} style={s.track}><View style={[s.fill, { width: `${progress.percent}%` }]} /></View>
          <View style={s.row}><View style={s.flex}><AppText style={s.label}>{t('MISSIONS DONE', 'MISSION HOÀN THÀNH')}</AppText><AppText style={s.number}>{progress.completed} / {progress.total}</AppText></View><Button title={t('View Journal', 'Xem nhật ký')} secondary style={s.button} textStyle={s.buttonText} onPress={() => router.push({ pathname: '/collections/[id]', params: { id: item.id } })} /></View>
        </View>;
      })}
      {activity.participations.data?.filter(item => item.status === 'COMPLETED').map(item => <Button key={item.id} title={t('View completed Mission', 'Xem Mission đã hoàn thành')} secondary style={s.button} textStyle={s.buttonText} onPress={() => router.push({ pathname: '/participations/[id]/completed', params: { id: item.id } })} />)}
    </View>}
  </>;
}
function JournalBooking({ booking, participation }: { booking: BookingDto; participation?: ParticipationDto }) {
  const { api } = useRuntime(); const { session } = useSession(); const cache = useQueryClient(); const locked = useRef(false); const t = useTranslation(); const { language } = usePreferences();
  const occurrence = useQuery({ queryKey: ['public', 'schedule-occurrences', booking.occurrenceId], queryFn: ({ signal }) => api.occurrence(booking.occurrenceId, signal) });
  const experience = useQuery({ queryKey: ['public', 'experiences', occurrence.data?.experienceId], enabled: occurrence.isSuccess, queryFn: ({ signal }) => api.experience(occurrence.data!.experienceId, signal) });
  const verify = useMutation({ mutationFn: async () => {
    if (!experience.data || booking.status !== 'CONFIRMED') throw new Error('A confirmed booking is required.');
    const record = participation ?? await api.startParticipation(session.getToken()!, { missionId: experience.data.missionId, bookingId: booking.id });
    return record;
  }, onSuccess: record => { void cache.invalidateQueries({ queryKey: ['private', 'participations'] }); router.push(record.status === 'COMPLETED'
    ? { pathname: '/participations/[id]/completed', params: { id: record.id } }
    : { pathname: '/scan', params: { missionId: record.missionId, bookingId: booking.id } });
  }, onSettled: () => { locked.current = false; } });
  return <View style={s.booking}>
    {occurrence.isPending || experience.isPending && !occurrence.isError ? <Loading /> : occurrence.isError || experience.isError ? <Feedback title={t('Unable to load booking details', 'Không tải được chi tiết booking')} retry={() => { void occurrence.refetch(); void experience.refetch(); }} /> : <>
      <View style={s.row}><Icon icon={Clock} size={17} /><AppText style={s.time}>{scheduleDate(occurrence.data!.startsAt, language)} · {scheduleTime(occurrence.data!.startsAt, language)} - {scheduleTime(occurrence.data!.endsAt, language)}</AppText></View>
      <AppText style={s.title}>{experience.data?.title}</AppText><AppText style={s.copy}>{experience.data?.description}</AppText>
      <AppText style={s.status}>{participation?.status === 'COMPLETED' ? t('Mission completed', 'Mission đã hoàn thành') : booking.status === 'PENDING' ? t('Pending booking', 'Booking đang chờ') : t('Confirmed', 'Đã xác nhận')}</AppText>
      <View style={s.actions}><AppText style={s.label}>{t('QUICK ACTIONS', 'THAO TÁC NHANH')}</AppText>
        <Button title={t('Booking details', 'Chi tiết booking')} secondary style={s.action} textStyle={s.actionText} trailing={<Icon icon={ArrowUpRight} size={15} />} onPress={() => router.push({ pathname: '/bookings/[id]', params: { id: booking.id } })} />
        <Button title={participation?.status === 'COMPLETED' ? t('View completion', 'Xem hoàn thành') : t('Verification', 'Xác minh')} disabled={booking.status !== 'CONFIRMED'} secondary loading={verify.isPending} style={s.action} textStyle={s.actionText} trailing={<Icon icon={QrCode} size={15} />} onPress={() => { if (locked.current) return; locked.current = true; verify.mutate(); }} />
      </View>
    </>}
    {verify.isError && <Feedback title={t('Unable to open verification', 'Không mở được xác minh')} message={errorMessage(verify.error)} />}
  </View>;
}
const s = StyleSheet.create({
  section: { gap: 16 }, heading: { fontFamily: 'SourceSerif4_600SemiBold', fontSize: 24, lineHeight: 32, color: theme.entry.deep }, rule: { height: 2, backgroundColor: '#1b433233' }, booking: { padding: 16, borderWidth: 1, borderColor: theme.entry.border, borderRadius: 8, gap: 12, backgroundColor: '#fff' }, row: { flexDirection: 'row', gap: 8, alignItems: 'center' }, flex: { flex: 1, minWidth: 0, gap: 4 }, time: { flex: 1, fontFamily: theme.entry.semibold, fontSize: 12, lineHeight: 18, color: theme.entry.forest }, title: { fontFamily: 'SourceSerif4_600SemiBold', fontSize: 22, lineHeight: 28, color: theme.entry.deep }, copy: { fontSize: 14, lineHeight: 20, color: theme.entry.text }, status: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 16, backgroundColor: '#e4efe7', color: '#1e5c3b', fontSize: 11, lineHeight: 14 }, actions: { borderTopWidth: 1, borderColor: theme.entry.border, paddingTop: 12, gap: 8 }, label: { fontSize: 11, lineHeight: 14, color: theme.entry.text }, action: { minHeight: 44, paddingVertical: 10, borderWidth: 0, backgroundColor: theme.entry.input }, actionText: { fontFamily: theme.entry.regular, fontWeight: 'normal', fontSize: 14, lineHeight: 20 }, button: { minHeight: 44, paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8 }, buttonText: { fontSize: 12, lineHeight: 16, fontFamily: theme.entry.semibold, fontWeight: 'normal' }, collection: { borderWidth: 1, borderColor: theme.entry.border, borderRadius: 8, padding: 24, gap: 16 }, percent: { fontFamily: 'SourceSerif4_700Bold', fontSize: 36, lineHeight: 44, color: theme.entry.forest }, track: { height: 8, borderRadius: 4, backgroundColor: '#e2e3e0', overflow: 'hidden' }, fill: { height: 8, borderRadius: 4, backgroundColor: theme.entry.forest }, number: { fontFamily: theme.entry.semibold, fontSize: 18, lineHeight: 28 },
});
