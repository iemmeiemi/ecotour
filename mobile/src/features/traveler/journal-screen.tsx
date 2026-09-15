import { StyleSheet, View } from 'react-native';
import { useQueries, useQuery } from '@tanstack/react-query';
import CloudSun from 'lucide-react-native/icons/cloud-sun';
import Map from 'lucide-react-native/icons/map';
import { Icon } from '../../components/ui/icon';
import { Feedback, Loading } from '../../components/ui';
import { ConnectivityNotice } from '../../components/ui/connectivity';
import { useRuntime, useSession } from '../../providers/session';
import { usePreferences, useTranslation } from '../../providers/preferences';
import { openExplore, openLogin } from '../../navigation/backstack';
import { theme } from '../../theme/tokens';
import { EntryButton, EntryText } from '../../components/ui/entry';
import { useJournal, useTravelerProfile } from './queries';
import { MockBadge, TravelerShell, travelerStyles } from './components';
import { errorMessage } from '../../services/api/errors';
import { DiscoveryRail, JourneyPreview } from '../catalog/discovery-components';
import { publishedMissionCount } from '../community/model';
import { serviceTimeZone } from '../catalog/schedule-model';
import { discoveryContentMode } from '../../config/discovery-content';
import { JournalActivity, useJournalActivity } from './journal-activity';

export function JournalScreen() {
  const { status } = useSession();
  const { api } = useRuntime();
  const { language } = usePreferences();
  const profile = useTravelerProfile();
  const activity = useJournalActivity();
  const journal = useJournal();
  const collections = useQuery({ queryKey: ['public', 'collections'], queryFn: ({ signal }) => api.collections(signal) });
  const suggestions = collections.data?.filter(item => item.status === 'PUBLISHED').slice(0, 6) ?? [];
  const links = useQueries({ queries: suggestions.map(item => ({ queryKey: ['public', 'collections', item.id, 'missions'], queryFn: ({ signal }: { signal: AbortSignal }) => api.collectionMissions(item.id, signal) })) });
  const t = useTranslation();
  const sampleDisabled = journal.data?.source === 'mock' && discoveryContentMode === 'none';
  const content = sampleDisabled ? undefined : journal.data?.data;
  const name = profile.data?.displayName;
  const greeting = name ? t(`Welcome to your Journal, ${name}!`, `Chào mừng ${name} đến với nhật ký!`) : t('Welcome to your Journal!', 'Chào mừng đến với nhật ký!');
  return <TravelerShell active="journal">
    <View style={styles.dateRow}><EntryText style={travelerStyles.serif}>{new Intl.DateTimeFormat(language === 'vi' ? 'vi-VN' : 'en-GB', { timeZone: serviceTimeZone, day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date())}</EntryText>
      {content?.weather && <View style={styles.weather}><Icon icon={CloudSun} size={18} color={theme.entry.forest} /><EntryText style={styles.small}>{content.weather.celsius}°C {content.weather.condition === 'Sunny' ? t('Sunny', 'Nắng') : content.weather.condition}</EntryText><MockBadge source={journal.data!.source} /></View>}
    </View>
    {!activity.hasActivity && <View style={styles.welcome}><EntryText accessibilityRole="header" style={travelerStyles.serif}>{greeting}</EntryText><EntryText style={styles.welcomeCopy}>{t('Your blank canvas for sustainable journeys and positive impact.', 'Trang mới cho những hành trình bền vững và tác động tích cực.')}</EntryText></View>}
    <ConnectivityNotice />
    {status !== 'authenticated' && <EntryButton title={t('Log in to your journal', 'Đăng nhập để xem nhật ký')} onPress={openLogin} />}
    {status === 'authenticated' && <JournalActivity activity={activity} />}
    <View style={styles.journal}>
      <EntryText accessibilityRole="header" style={styles.sectionTitle}>{activity.hasActivity ? t('Explore Journeys', 'Khám phá hành trình') : t('Current Journal', 'Nhật ký hiện tại')}</EntryText><View style={styles.rule} />
      {status === 'authenticated' && !activity.hasActivity && <>
        {profile.isError && <Feedback title={t('Unable to load your profile', 'Không thể tải hồ sơ')} message={errorMessage(profile.error)} retry={() => { void profile.refetch(); }} />}
        {journal.isPending && <Loading />}
        {sampleDisabled && <Feedback title={t('Journal entries are not available yet', 'Nhật ký chưa khả dụng')} />}
        {journal.isError && <Feedback title={t('Unable to load your journal', 'Không thể tải nhật ký')} message={errorMessage(journal.error)} retry={() => { void journal.refetch(); }} />}
        {content && <><MockBadge source={journal.data!.source} />{content.entries.length ? content.entries.map(entry => <View key={entry.id} style={styles.empty}><EntryText>{entry.title}</EntryText></View>) : <View style={styles.empty}><Icon icon={Map} size={20} /><View style={styles.emptyCopy}><EntryText style={styles.emptyTitle}>{t('Your journal is waiting for its first story.', 'Nhật ký đang chờ câu chuyện đầu tiên.')}</EntryText><EntryText>{t('Explore journeys below to begin your expedition.', 'Khám phá những hành trình bên dưới để bắt đầu chuyến đi.')}</EntryText></View></View>}</>}
      </>}
      {collections.isPending ? <Loading /> : collections.isError ? <Feedback title={t('Unable to load journeys', 'Không tải được hành trình')} message={errorMessage(collections.error)} retry={() => { void collections.refetch(); }} />
        : suggestions.length ? <DiscoveryRail>{suggestions.map((item, index) => <JourneyPreview key={item.id} collection={item} missionCount={links[index]?.data ? publishedMissionCount(links[index].data!) : undefined} />)}</DiscoveryRail>
        : <Feedback title={t('No journeys to recommend yet', 'Chưa có hành trình được gợi ý')} />}
      <EntryButton title={t('Explore Now', 'Khám phá ngay')} onPress={openExplore} style={styles.explore} textStyle={styles.exploreText} />
    </View>
  </TravelerShell>;
}
const styles = StyleSheet.create({
  dateRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center', justifyContent: 'space-between', paddingBottom: 13, borderBottomWidth: 1, borderBottomColor: theme.entry.border }, weather: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 4 }, small: { fontFamily: theme.entry.medium, fontSize: 11, lineHeight: 14 },
  welcome: { paddingVertical: 16, gap: 8, borderBottomWidth: 1, borderBottomColor: theme.entry.border }, welcomeCopy: { fontSize: 16, lineHeight: 24 }, journal: { gap: 16 }, sectionTitle: { fontFamily: 'SourceSerif4_600SemiBold', color: theme.entry.ink, fontSize: 22, lineHeight: 28 }, rule: { width: 48, height: 2, backgroundColor: theme.entry.forest, marginTop: -8 },
  empty: { backgroundColor: theme.entry.surface, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }, emptyCopy: { flex: 1 }, emptyTitle: { color: theme.entry.ink, fontFamily: theme.entry.medium },
  explore: { borderRadius: 8, backgroundColor: theme.entry.deep }, exploreText: { fontFamily: 'SourceSerif4_600SemiBold', fontSize: 22, lineHeight: 28 },
});
