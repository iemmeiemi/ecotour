import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import Clock from 'lucide-react-native/icons/clock';
import { AppText, Button, Feedback, Loading } from '../../components/ui';
import { HeaderBar, formatMoney } from '../../components/ui/catalog';
import { Icon } from '../../components/ui/icon';
import { useRuntime } from '../../providers/session';
import { usePreferences, useTranslation } from '../../providers/preferences';
import { theme } from '../../theme/tokens';
import { errorMessage } from '../../services/api/errors';
import type { ExperienceDto } from '../../services/api/dto';
import { RemotePhoto } from '../catalog/discovery-components';
import { scheduleDate, scheduleTime, upcomingSchedules } from '../catalog/schedule-model';
import { MockBadge } from '../traveler/components';
import { localized, missionContent } from './content';

export function HostOptionsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { api } = useRuntime();
  const t = useTranslation();
  const query = useQuery({ queryKey: ['public', 'missions', id, 'experiences'], enabled: !!id, queryFn: ({ signal }) => api.experiences(id, signal) });
  const items = query.data?.filter(item => item.missionId === id && item.status === 'PUBLISHED') ?? [];
  return <SafeAreaView style={styles.screen}>
    <HeaderBar title={t('Choose a Host', 'Chọn host')} onBack={() => router.canGoBack() ? router.back() : router.replace(id ? { pathname: '/missions/[id]', params: { id } } : '/explore')} />
    <ScrollView contentContainerStyle={styles.content}>
      <AppText style={styles.intro}>{t('Choose a hosted experience for this mission.', 'Chọn trải nghiệm có host cho nhiệm vụ này.')}</AppText>
      {!id ? <Feedback title={t('Mission not found', 'Không tìm thấy nhiệm vụ')} /> : query.isPending ? <Loading /> : query.isError ? <Feedback title={t('Unable to load hosts', 'Không tải được danh sách host')} message={errorMessage(query.error)} retry={() => { void query.refetch(); }} />
        : items.length ? items.map(item => <HostOption key={item.id} experience={item} />) : <Feedback title={t('No hosted experiences yet', 'Chưa có trải nghiệm cùng host')} message={t('You can return to the mission and explore the self-guided option.', 'Bạn có thể quay lại nhiệm vụ và chọn tự khám phá.')} />}
      <View style={styles.note}><AppText style={styles.noteTitle}>{t('About Hosted Experiences', 'Về trải nghiệm cùng host')}</AppText><AppText style={styles.copy}>{t('Choose an experience to see its schedule, price and visit details before booking.', 'Chọn trải nghiệm để xem lịch, giá và chi tiết trước khi đặt chỗ.')}</AppText></View>
    </ScrollView>
  </SafeAreaView>;
}
function HostOption({ experience }: { experience: ExperienceDto }) {
  const { api } = useRuntime();
  const { language } = usePreferences();
  const t = useTranslation();
  const extra = missionContent.experience(experience.id);
  const schedules = useQuery({ queryKey: ['public', 'experiences', experience.id, 'occurrences'], queryFn: ({ signal }) => api.occurrences(experience.id, signal) });
  const next = upcomingSchedules(schedules.data ?? [], experience.id).find(item => item.status === 'AVAILABLE');
  return <View style={styles.card}>
    <RemotePhoto uri={extra?.hostImageUrl} label={experience.title} style={styles.image}>
      <View style={styles.imageTitle}><AppText style={styles.hostName}>{extra ? localized(extra.hostName, language) : experience.title}</AppText>{extra && <MockBadge source="mock" />}</View>
    </RemotePhoto>
    <View style={styles.body}>
      {extra && <AppText style={styles.noteTitle}>{experience.title}</AppText>}
      {schedules.isError ? <Feedback title={t('Schedule unavailable', 'Chưa tải được lịch')} retry={() => { void schedules.refetch(); }} /> : schedules.isPending ? <Loading /> : next ? <View style={styles.time}><Icon icon={Clock} size={20} /><AppText style={styles.copy}>{scheduleDate(next.startsAt, language)} · {scheduleTime(next.startsAt, language)} - {scheduleTime(next.endsAt, language)}</AppText></View> : <AppText style={styles.copy}>{t('No upcoming availability', 'Chưa có lịch trống sắp tới')}</AppText>}
      <AppText numberOfLines={3} style={styles.copy}>{experience.description ?? t('The host has not added a description yet.', 'Host chưa bổ sung mô tả.')}</AppText>
      <View style={styles.footer}><AppText style={styles.price}>{formatMoney(experience.price, experience.currency, language)}</AppText><Button title={t('Select Host', 'Chọn host')} secondary onPress={() => router.push({ pathname: '/experiences/[id]', params: { id: experience.id } })} style={styles.select} textStyle={styles.selectText} /></View>
    </View>
  </View>;
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.entry.paper }, content: { padding: 20, gap: 16, paddingBottom: 32 }, intro: { fontSize: 16, lineHeight: 24, color: theme.entry.text },
  card: { borderRadius: 8, borderWidth: 1, borderColor: theme.entry.border, overflow: 'hidden', backgroundColor: theme.entry.paper }, image: { height: 192, width: '100%', justifyContent: 'flex-end' },
  imageTitle: { padding: 16, gap: 6, backgroundColor: '#00000066' }, hostName: { fontFamily: 'SourceSerif4_600SemiBold', fontSize: 24, lineHeight: 32, color: '#fff' },
  body: { padding: 16, gap: 12 }, time: { flexDirection: 'row', gap: 8, alignItems: 'center' }, copy: { fontSize: 14, lineHeight: 20, color: theme.entry.text, flexShrink: 1 },
  footer: { borderTopWidth: 1, borderTopColor: theme.entry.border, paddingTop: 12, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  price: { fontFamily: 'SourceSerif4_600SemiBold', fontSize: 22, lineHeight: 28, color: theme.entry.deep }, select: { borderWidth: 0, padding: 8 }, selectText: { fontSize: 12, lineHeight: 16 },
  note: { borderTopWidth: 1, borderTopColor: theme.entry.border, paddingTop: 16, gap: 8 }, noteTitle: { fontFamily: theme.entry.semibold, fontSize: 12, lineHeight: 18 },
});
