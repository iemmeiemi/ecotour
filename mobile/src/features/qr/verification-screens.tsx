import { useRef, useState } from 'react';
import { ScrollView, Share, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import Check from 'lucide-react-native/icons/check';
import BadgeCheck from 'lucide-react-native/icons/badge-check';
import Coffee from 'lucide-react-native/icons/coffee';
import Info from 'lucide-react-native/icons/info';
import ArrowRight from 'lucide-react-native/icons/arrow-right';
import Share2 from 'lucide-react-native/icons/share-2';
import QrCode from 'lucide-react-native/icons/qr-code';
import { AppText, Button, Feedback, Loading } from '../../components/ui';
import { HeaderBar, StickyActionBar } from '../../components/ui/catalog';
import { Icon, IconButton } from '../../components/ui/icon';
import { theme } from '../../theme/tokens';
import { usePreferences, useTranslation } from '../../providers/preferences';
import { errorMessage } from '../../services/api/errors';
import { RemotePhoto } from '../catalog/discovery-components';
import { scheduleDate, scheduleTime } from '../catalog/schedule-model';
import { useParticipationRecord } from './record-queries';

export const completionPhoto = 'https://www.figma.com/api/mcp/asset/12f731f6-1ffe-4c30-8215-ae1e72791e48/4ce5b.png';
const coffeeMissionId = 'c3333333-3333-4333-8333-333333333333';

export function VerificationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const record = useParticipationRecord(undefined, id);
  const t = useTranslation(); const { language } = usePreferences();
  const cache = useQueryClient(); const locked = useRef(false);
  const verified = record.valid && record.verification.data?.status === 'VERIFIED' && record.verification.data.verificationType === 'QR_CODE';
  const hosted = record.participation.data?.participationType === 'HOSTED' && !!record.participation.data.bookingId;
  const mutation = useMutation({ retry: false, mutationFn: async () => {
    if (!verified || !hosted) throw new Error('A hosted booking verification is required.');
    const value = await record.api.completeWithQr(record.token(), record.participation.data!.id, id);
    if (value.userId !== record.account.data?.id || value.status !== 'COMPLETED' || !value.completedAt) throw new Error('Completion has not been confirmed. Please check again.');
    return value;
  }, onSuccess: value => {
    void cache.invalidateQueries({ queryKey: ['private'] });
    router.replace({ pathname: '/participations/[id]/completed', params: { id: value.id } });
  }, onSettled: () => { locked.current = false; } });
  const failure = record.account.error ?? record.verification.error ?? record.participation.error;
  const date = record.verification.data?.verifiedAt;
  return <SafeAreaView style={styles.screen}><View style={styles.frame}>
    <HeaderBar title={t('Mission Verification', 'Xác minh Mission')} actionSize={44} />
    <ScrollView contentContainerStyle={styles.content}>
      {!record.allowed && !record.account.isPending && <Feedback title={t('Please sign in to view this record', 'Đăng nhập để xem bản ghi')} />}
      {failure ? <Feedback title={t('Unable to load verification', 'Không tải được xác minh')} message={errorMessage(failure)} retry={() => { void record.account.refetch(); void record.verification.refetch(); void record.participation.refetch(); }} />
        : !record.valid ? <Loading /> : !verified ? <Feedback title={t('Verification not confirmed', 'Chưa xác nhận xác minh')} /> : <>
          <View style={styles.center}><View style={styles.validatedCircle}><Icon icon={Check} size={28} color="#065f46" /></View>
            <View style={styles.badge}><Icon icon={BadgeCheck} size={11} color="#065f46" /><AppText style={styles.badgeText}>{t('Verified', 'Đã xác minh')}</AppText></View>
            <AppText accessibilityRole="header" style={styles.heading}>{t('Station Code Validated', 'Mã trạm hợp lệ')}</AppText>
            <AppText style={styles.subtitle}>{t('Continue to record your Mission completion.', 'Tiếp tục để ghi nhận hoàn thành Mission.')}</AppText>
          </View>
          <View style={styles.evidence}>
            <View style={styles.row}><View style={styles.stationIcon}><Icon icon={Coffee} size={18} /></View><View style={styles.flex}>
              <AppText style={styles.caption}>{t('MISSION', 'MISSION')}</AppText><AppText style={styles.missionTitle}>{record.mission.data?.title ?? t('Mission details unavailable', 'Chưa tải được Mission')}</AppText>
            </View></View>
            <View style={styles.rule} /><View style={styles.detailsRow}>
              <View style={styles.flex}><AppText style={styles.caption}>{t('Verification Code', 'Mã xác minh')}</AppText><AppText selectable style={styles.code}>{record.verification.data!.evidenceRef}</AppText></View>
              <View style={styles.flex}><AppText style={styles.caption}>{t('Scan Time', 'Thời điểm xác minh')}</AppText><AppText style={styles.copy}>{date ? `${scheduleDate(date, language)} · ${scheduleTime(date, language)} (UTC+7)` : t('Not provided', 'Chưa cung cấp')}</AppText></View>
            </View>
          </View>
          <View style={styles.notice}><Icon icon={Info} size={14} /><AppText style={[styles.small, styles.flex]}>{t('The code has been verified. Tap Continue to save your Mission completion.', 'Mã đã được xác minh. Nhấn Tiếp tục để ghi nhận hoàn thành Mission.')}</AppText></View>
          {!hosted && <Feedback title={t('Hosted booking required', 'Cần booking trải nghiệm có Host')} />}
          {mutation.isError && <Feedback title={t('Completion not confirmed', 'Chưa xác nhận hoàn thành')} message={errorMessage(mutation.error)} />}
        </>}
    </ScrollView>
    <StickyActionBar><Button title={t('Continue', 'Tiếp tục')} style={styles.button} textStyle={styles.buttonText} disabled={!verified || !hosted} loading={mutation.isPending} trailing={<Icon icon={ArrowRight} size={12} color="#fff" />} onPress={() => { if (locked.current) return; locked.current = true; mutation.mutate(); }} /></StickyActionBar>
  </View></SafeAreaView>;
}

export function MissionCompletedScreen() {
  const { id } = useLocalSearchParams<{ id: string }>(); const record = useParticipationRecord(id);
  const { language } = usePreferences(); const t = useTranslation(); const [shareError, setShareError] = useState('');
  const complete = record.valid && record.participation.data?.status === 'COMPLETED' && !!record.participation.data.completedAt;
  const evidence = record.verifications.data?.find(item => item.status === 'VERIFIED' && item.verificationType === 'QR_CODE');
  const failure = record.account.error ?? record.participation.error;
  const share = async () => { try { await Share.share({ message: `${record.mission.data?.title ?? 'EcoTour Mission'}\necotour-alpha://missions/${record.participation.data!.missionId}` }); } catch { setShareError(t('Unable to share. Please try again.', 'Không chia sẻ được. Vui lòng thử lại.')); } };
  return <SafeAreaView style={styles.screen}><View style={styles.frame}>
    <HeaderBar title={t('Your Journey', 'Hành trình của bạn')} actionSize={44} action={<IconButton icon={Share2} size={16} label={t('Share Mission', 'Chia sẻ Mission')} disabled={!complete} onPress={() => { void share(); }} />} />
    <ScrollView contentContainerStyle={styles.content}>
      {failure ? <Feedback title={t('Unable to load completion', 'Không tải được kết quả hoàn thành')} message={errorMessage(failure)} retry={() => { void record.participation.refetch(); }} />
        : !record.valid ? <Loading /> : !complete ? <Feedback title={t('Mission is not completed', 'Mission chưa hoàn thành')} message={t('Finish verification before viewing this record.', 'Hoàn tất xác minh trước khi xem bản ghi này.')} /> : <>
          <View style={styles.center}><View style={styles.completedCircle}><Icon icon={Check} size={28} /></View>
            <AppText accessibilityRole="header" style={styles.heading}>{t("You've Completed the Mission!", 'Bạn đã hoàn thành Mission!')}</AppText>
            <AppText style={styles.subtitle}>{t("A new chapter in your traveler's journey.", 'Một chương mới trên hành trình khám phá.')}</AppText>
          </View>
          <View style={styles.mission}>
            {record.participation.data!.missionId === coffeeMissionId && <RemotePhoto uri={completionPhoto} label={t('Coffee fields', 'Đồi cà phê')} style={styles.photo} />}
            <View style={styles.missionCopy}><AppText style={styles.caption}>MISSION</AppText><AppText style={styles.missionHeading}>{record.mission.data?.title ?? t('Mission details unavailable', 'Chưa tải được Mission')}</AppText></View>
          </View>
          <View style={styles.log}><AppText style={styles.caption}>{t('VERIFICATION DETAILS', 'CHI TIẾT XÁC MINH')}</AppText>
            <Fact label={t('Participation Mode', 'Hình thức tham gia')} value={record.participation.data!.participationType === 'HOSTED' ? t('Hosted Experience', 'Trải nghiệm có Host') : t('Self-guided', 'Tự khám phá')} />
            <Fact label={t('Completion Time', 'Thời điểm hoàn thành')} value={`${scheduleDate(record.participation.data!.completedAt!, language)} · ${scheduleTime(record.participation.data!.completedAt!, language)} (UTC+7)`} />
            <View style={styles.detailsRow}><AppText style={[styles.copy, styles.flex]}>{t('Verification Method', 'Hình thức xác minh')}</AppText><Icon icon={QrCode} size={14} /><AppText style={[styles.copy, styles.flex]}>{evidence ? t('Verified via QR Code', 'Đã xác minh qua QR') : t('Details unavailable', 'Chưa tải được chi tiết')}</AppText></View>
            <View style={styles.detailsRow}><AppText style={[styles.copy, styles.flex]}>{t('Record Status', 'Trạng thái bản ghi')}</AppText><View style={styles.badge}><AppText style={styles.badgeText}>{t('COMPLETED', 'HOÀN THÀNH')}</AppText></View></View>
          </View>
          <View style={styles.notice}><Icon icon={Info} size={16} /><AppText style={[styles.small, styles.flex]}>{t('Your completion has been saved. Reopening this screen does not create another completion.', 'Kết quả đã được lưu. Mở lại màn hình này không tạo thêm lượt hoàn thành.')}</AppText></View>
          {!!shareError && <AppText accessibilityRole="alert" style={styles.error}>{shareError}</AppText>}
          <Button title={t('Explore Community', 'Khám phá cộng đồng')} disabled={!record.mission.data} style={styles.button} textStyle={styles.buttonText} trailing={<Icon icon={ArrowRight} size={16} color="#fff" />} onPress={() => router.push({ pathname: '/communities/[id]', params: { id: record.mission.data!.communityId } })} />
          <Button title={t('View My History', 'Xem lịch sử của tôi')} secondary style={styles.button} textStyle={styles.buttonText} onPress={() => router.replace('/')} />
        </>}
    </ScrollView>
  </View></SafeAreaView>;
}
function Fact({ label, value }: { label: string; value: string }) { return <View style={[styles.detailsRow, styles.fact]}><AppText style={[styles.copy, styles.flex]}>{label}</AppText><AppText style={[styles.copy, styles.factValue]}>{value}</AppText></View>; }
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.entry.background }, frame: { flex: 1, width: '100%', maxWidth: 480, alignSelf: 'center' }, content: { padding: 20, paddingBottom: 32, gap: 16 },
  center: { alignItems: 'center', gap: 8, paddingBottom: 12 }, validatedCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#d1fae5', borderWidth: 2, borderColor: '#6ee7b7', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }, completedCircle: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#d8f3dc', borderWidth: 1, borderColor: '#b7e4c7', alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  heading: { fontFamily: 'SourceSerif4_600SemiBold', fontSize: 24, lineHeight: 32, color: theme.entry.forest, textAlign: 'center' }, subtitle: { fontSize: 12, lineHeight: 20, textAlign: 'center', maxWidth: 320, color: theme.entry.text },
  badge: { flexDirection: 'row', gap: 6, alignItems: 'center', borderRadius: 16, paddingHorizontal: 12, paddingVertical: 4, backgroundColor: '#d1fae5' }, badgeText: { fontFamily: theme.entry.semibold, fontSize: 11, lineHeight: 16, color: '#065f46' },
  evidence: { borderWidth: 1, borderColor: theme.entry.border, borderRadius: 8, backgroundColor: '#fff', padding: 20, gap: 12 }, row: { flexDirection: 'row', gap: 12, alignItems: 'center' }, stationIcon: { width: 48, height: 48, borderRadius: 8, backgroundColor: theme.entry.surface, alignItems: 'center', justifyContent: 'center' }, flex: { flex: 1, minWidth: 0 }, caption: { fontSize: 11, lineHeight: 16, color: theme.entry.text }, missionTitle: { fontFamily: 'SourceSerif4_500Medium', fontSize: 16, lineHeight: 20, color: theme.entry.forest }, rule: { height: 1, backgroundColor: theme.entry.border }, detailsRow: { flexDirection: 'row', alignItems: 'center', gap: 12 }, code: { fontFamily: theme.entry.semibold, fontSize: 12, lineHeight: 18, color: theme.entry.deep }, copy: { fontSize: 12, lineHeight: 18, color: theme.entry.text }, small: { fontSize: 11.5, lineHeight: 19, color: theme.entry.text }, notice: { flexDirection: 'row', gap: 10, padding: 14, backgroundColor: theme.entry.surface, borderRadius: 8 },
  mission: { borderRadius: 8, borderWidth: 1, borderColor: theme.entry.border, backgroundColor: '#fff', overflow: 'hidden' }, photo: { height: 176, width: '100%' }, missionCopy: { padding: 16, gap: 6 }, missionHeading: { fontFamily: 'SourceSerif4_600SemiBold', fontSize: 18, lineHeight: 25, color: theme.entry.ink }, log: { paddingVertical: 16, gap: 12, borderTopWidth: 1, borderBottomWidth: 1, borderColor: theme.entry.border }, fact: { paddingBottom: 11, borderBottomWidth: 1, borderColor: theme.entry.border }, factValue: { flex: 1, textAlign: 'right' }, button: { minHeight: 48, paddingVertical: 14, paddingHorizontal: 16, borderRadius: 8 }, buttonText: { fontFamily: theme.entry.semibold, fontWeight: 'normal', fontSize: 14, lineHeight: 20 }, error: { fontSize: 12, color: theme.entry.error },
});
