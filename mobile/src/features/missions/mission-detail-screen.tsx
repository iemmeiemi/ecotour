import { useState } from 'react';
import { Modal, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import Bookmark from 'lucide-react-native/icons/bookmark';
import Compass from 'lucide-react-native/icons/compass';
import Sprout from 'lucide-react-native/icons/sprout';
import UsersRound from 'lucide-react-native/icons/users-round';
import X from 'lucide-react-native/icons/x';
import { AppText, Button, Feedback, Loading } from '../../components/ui';
import { Icon, IconButton } from '../../components/ui/icon';
import { ExpandableCopy } from '../../components/ui/expandable-copy';
import { LocationMap } from '../../components/ui/location-map';
import { StickyActionBar } from '../../components/ui/catalog';
import { ConnectivityNotice } from '../../components/ui/connectivity';
import { useRuntime, useSession } from '../../providers/session';
import { usePreferences, useTranslation } from '../../providers/preferences';
import { errorMessage } from '../../services/api/errors';
import { theme } from '../../theme/tokens';
import { RemotePhoto } from '../catalog/discovery-components';
import { discoveryContent } from '../community/content';
import { MockBadge } from '../traveler/components';
import { localized, missionContent } from './content';

export function MissionDetailScreen() {
  const { id: param } = useLocalSearchParams<{ id: string }>();
  const id = typeof param === 'string' ? param : '';
  const { api } = useRuntime();
  const { status } = useSession();
  const { language } = usePreferences();
  const t = useTranslation();
  const [selfGuided, setSelfGuided] = useState(false);
  const mission = useQuery({ queryKey: ['public', 'missions', id], queryFn: ({ signal }) => api.mission(id, signal), enabled: !!id });
  const communityId = mission.data?.communityId;
  const community = useQuery({ queryKey: ['public', 'communities', communityId], queryFn: ({ signal }) => api.community(communityId!, signal), enabled: !!communityId });
  const story = missionContent.mission(mission.data?.slug ?? '');
  const area = discoveryContent.community(community.data?.slug ?? '');
  const back = () => router.canGoBack() ? router.back() : router.replace('/explore');
  return <SafeAreaView style={styles.screen}>
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      {!mission.data && <View style={styles.top}><IconButton icon={ArrowLeft} label={t('Go back', 'Quay lại')} onPress={back} /></View>}
      <ConnectivityNotice />
      {!id ? <Feedback title={t('Mission not found', 'Không tìm thấy nhiệm vụ')} /> : mission.isPending ? <Loading /> : mission.isError ? <View style={styles.section}><Feedback title={t('Unable to load mission', 'Không tải được nhiệm vụ')} message={errorMessage(mission.error)} retry={() => { void mission.refetch(); }} /></View> : mission.data && <>
        <RemotePhoto uri={story?.imageUrl} label={mission.data.title} style={styles.hero}>
          <View style={styles.shade} />
          <View style={styles.top}><IconButton icon={ArrowLeft} label={t('Go back', 'Quay lại')} onPress={back} /><IconButton icon={Bookmark} label={t('Save mission unavailable', 'Chưa thể lưu nhiệm vụ')} disabled onPress={() => undefined} /></View>
          <View style={styles.heroCopy}>
            <AppText style={styles.kicker}>{t('COMMUNITY MISSION', 'NHIỆM VỤ CỘNG ĐỒNG')}</AppText>
            <AppText accessibilityRole="header" style={styles.heroTitle}>{mission.data.title}</AppText>
            {community.data && <AppText style={styles.heroMeta}>{community.data.name}</AppText>}
            {story && <MockBadge source="mock" />}
          </View>
        </RemotePhoto>
        <View style={styles.section}>
          <ExpandableCopy label={t('About the mission', 'Giới thiệu nhiệm vụ')} text={mission.data.description ?? t('The community has not added a mission description yet.', 'Cộng đồng chưa bổ sung mô tả nhiệm vụ.')} />
          <View style={styles.rule} />
          <AppText accessibilityRole="header" style={styles.heading}>{story ? localized(story.heading, language) : t('The story', 'Câu chuyện')}</AppText>
          {story ? <><MockBadge source="mock" /><ExpandableCopy text={localized(story.story, language)} label={t('The story', 'Câu chuyện')} />
            <View style={styles.note}><Icon icon={Sprout} size={22} /><AppText style={styles.noteTitle}>{t("WHY IT'S INTERESTING", 'ĐIỀU THÚ VỊ')}</AppText><AppText style={styles.copy}>{localized(story.interest, language)}</AppText></View></>
            : <AppText style={styles.copy}>{t('More stories will be added by the community.', 'Cộng đồng sẽ bổ sung câu chuyện chi tiết.')}</AppText>}
          <AppText accessibilityRole="header" style={styles.heading}>{t('The Terrain', 'Địa hình')}</AppText>
          {community.isError && <Feedback title={t('Unable to load region', 'Không tải được khu vực')} retry={() => { void community.refetch(); }} />}
          <LocationMap query={area?.mapSearch} label={community.data?.name ?? t('Community location', 'Vị trí cộng đồng')} sample={!!area} />
          {community.data && <Button title={t('View Region Details', 'Xem chi tiết khu vực')} secondary onPress={() => router.push({ pathname: '/communities/[id]', params: { id: community.data.id } })} />}
        </View>
      </>}
    </ScrollView>
    {mission.data?.status === 'PUBLISHED' && <StickyActionBar>
      <AppText style={styles.choose}>{t('CHOOSE YOUR PATH', 'CHỌN CÁCH KHÁM PHÁ')}</AppText>
      <Button title={t('Explore It Yourself', 'Tự mình khám phá')} secondary leading={<Icon icon={Compass} size={18} />} onPress={() => setSelfGuided(true)} style={styles.path} textStyle={styles.pathText} />
      <Button title={t('Join a Local Host', 'Tham gia cùng host địa phương')} leading={<Icon icon={UsersRound} size={18} color="#fff" />} onPress={() => router.push({ pathname: '/missions/[id]/experiences', params: { id } })} style={[styles.path, styles.primary]} textStyle={styles.pathText} />
    </StickyActionBar>}
    {mission.data && mission.data.status !== 'PUBLISHED' && <View style={styles.section}><Feedback title={t('This mission is unavailable', 'Nhiệm vụ này chưa khả dụng')} /></View>}
    <Modal visible={selfGuided} transparent animationType="slide" onRequestClose={() => setSelfGuided(false)}>
      <View style={styles.backdrop}><SafeAreaView edges={['bottom']} style={styles.sheet}>
        <View style={styles.sheetTop}><AppText style={styles.heading}>{t('Explore It Yourself', 'Tự mình khám phá')}</AppText><IconButton icon={X} label={t('Close', 'Đóng')} onPress={() => setSelfGuided(false)} /></View>
        <ScrollView contentContainerStyle={styles.sheetContent}>
          <AppText style={styles.copy}>{t('No host booking is required for self-guided participation. Check local access arrangements before visiting. Use the on-site QR when it is available to submit your visit for verification.', 'Tham gia tự khám phá không cần đặt chỗ với host. Kiểm tra điều kiện tiếp cận trước khi đến. Sử dụng mã QR tại địa điểm nếu có để gửi lượt tham gia xác minh.')}</AppText>
          <AppText style={styles.copy}>{t('Opening this guide does not record a completed mission.', 'Mở hướng dẫn này không ghi nhận hoàn thành nhiệm vụ.')}</AppText>
          <Button title={t('Scan on-site QR', 'Quét QR tại địa điểm')} onPress={() => { setSelfGuided(false); router.push(status === 'authenticated' ? '/scan' : { pathname: '/login', params: { next: '/scan' } }); }} />
        </ScrollView>
      </SafeAreaView></View>
    </Modal>
  </SafeAreaView>;
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.entry.paper }, content: { paddingBottom: 24 },
  hero: { minHeight: 260, justifyContent: 'space-between' }, shade: { ...StyleSheet.absoluteFill, backgroundColor: '#00000042' },
  top: { padding: 16, flexDirection: 'row', justifyContent: 'space-between' }, heroCopy: { padding: 20, gap: 8 },
  kicker: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, backgroundColor: theme.entry.error, color: '#fff', fontFamily: theme.entry.medium, fontSize: 11, lineHeight: 14 },
  heroTitle: { fontFamily: 'SourceSerif4_600SemiBold', fontSize: 24, lineHeight: 32, color: '#fff' }, heroMeta: { fontSize: 14, lineHeight: 20, color: '#fff' },
  section: { padding: 20, gap: 16 }, rule: { height: 2, width: 64, backgroundColor: theme.entry.border, marginVertical: 8 },
  heading: { fontFamily: 'SourceSerif4_600SemiBold', color: theme.entry.deep, fontSize: 22, lineHeight: 28, flexShrink: 1 }, copy: { fontSize: 14, lineHeight: 22, color: theme.entry.text },
  note: { padding: 16, gap: 12, backgroundColor: theme.entry.input, borderRadius: 8 }, noteTitle: { fontFamily: theme.entry.semibold, fontSize: 12, lineHeight: 16 },
  choose: { fontFamily: theme.entry.medium, fontSize: 11, lineHeight: 14, textAlign: 'center', color: theme.entry.text }, path: { minHeight: 48, paddingVertical: 12, borderRadius: 28 }, pathText: { fontFamily: theme.entry.semibold, fontSize: 12, lineHeight: 16 }, primary: { backgroundColor: theme.entry.forest },
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: '#00000066' }, sheet: { maxHeight: '80%', backgroundColor: theme.entry.paper, borderTopLeftRadius: 8, borderTopRightRadius: 8 }, sheetTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 }, sheetContent: { padding: 20, gap: 16 },
});
