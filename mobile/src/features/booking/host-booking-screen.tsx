import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import QrCode from 'lucide-react-native/icons/qr-code';
import ScanLine from 'lucide-react-native/icons/scan-line';
import Clock from 'lucide-react-native/icons/clock';
import Target from 'lucide-react-native/icons/target';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText, Button, Feedback, Loading } from '../../components/ui';
import { Icon } from '../../components/ui/icon';
import { HeaderBar, StatusBadge, StickyActionBar } from '../../components/ui/catalog';
import { usePreferences, useTranslation } from '../../providers/preferences';
import { theme } from '../../theme/tokens';
import { scheduleDate, scheduleTime } from '../catalog/schedule-model';
import { BookingSheet, bookingStyles as s } from './components';
import { credentialAdapter, credentialState } from './credential-adapter';

export function HostBookingScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const t = useTranslation();
  const { language } = usePreferences();
  const cache = useQueryClient();
  const [showCode, setShowCode] = useState(false);
  const [revoke, setRevoke] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const locked = useRef(false);
  const queryKey = ['sample', 'host-booking', id];
  const query = useQuery({ queryKey, enabled: !!id, queryFn: () => credentialAdapter.get(id!) });
  const value = query.data;
  const state = value ? credentialState(value.credential, now) : null;
  useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 15000); return () => clearInterval(timer); }, []);
  const mutation = useMutation({ retry: false, mutationFn: () => credentialAdapter.revoke(id!), onSuccess: data => { cache.setQueryData(queryKey, data); setRevoke(false); setShowCode(false); }, onSettled: () => { locked.current = false; } });
  const statusLabel = state?.status === 'REVOKED' ? t('Revoked', 'Đã thu hồi') : state?.status === 'EXPIRED' ? t('Expired', 'Hết hạn') : state?.status === 'EXHAUSTED' ? t('Fully used', 'Đã dùng hết') : t('Partially Verified', 'Đã xác minh một phần');
  return <SafeAreaView style={s.screen}><View style={[s.frame, styles.frame]}>
    <HeaderBar title={value ? `Booking #${value.reference}` : t('Host Booking', 'Đặt chỗ của Host')} actionSize={44} onBack={() => router.canGoBack() ? router.back() : router.replace('/bookings')} />
    <ScrollView contentContainerStyle={[s.content, styles.content]}>
      {!!id && query.isPending && <Loading />}
      {query.isError && <Feedback title={t('Unable to load credential', 'Không tải được mã xác minh')} retrySize="compact" retry={() => { void query.refetch(); }} />}
      {(!id || query.isSuccess && !value) && <Feedback title={t('Host booking unavailable', 'Đặt chỗ của Host chưa khả dụng')} message={t('Host booking access and verification are not available for this booking.', 'Chưa hỗ trợ truy cập và xác minh của Host cho đặt chỗ này.')} />}
      {value && state && <>
        <AppText style={s.sample}>{t('Sample host booking · Simulated credential, not valid for entry', 'Đặt chỗ Host mẫu · Mã mô phỏng, không dùng để tham gia')}</AppText>
        <View style={s.section}><View style={s.row}><StatusBadge label={t('Confirmed', 'Đã xác nhận')} tone="success" /><AppText style={s.sample}>{t('Sample status', 'Trạng thái mẫu')}</AppText></View>
          <AppText style={s.small}>{t('Hosted experience', 'Trải nghiệm có Host')}</AppText><AppText style={styles.title}>{value.title}</AppText>
          <View style={s.row}><Icon icon={Target} size={12} /><AppText style={[s.copy, styles.flex]}>{t('Mission', 'Nhiệm vụ')}: {value.mission}</AppText></View><View style={s.divider} />
          <View style={styles.facts}><View style={styles.fact}><AppText style={s.label}>{t('SCHEDULE', 'LỊCH DIỄN RA')}</AppText><AppText style={s.strong}>{scheduleDate(value.startsAt, language)}</AppText><AppText style={s.copy}>{scheduleTime(value.startsAt, language)} - {scheduleTime(value.endsAt, language)}</AppText><AppText style={s.small}>UTC+7</AppText></View><View style={styles.fact}><AppText style={s.label}>{t('REGISTERED PARTY', 'NHÓM ĐÃ ĐẶT')}</AppText><AppText style={s.strong}>{value.quantity} {t('guests', 'khách')}</AppText><AppText style={s.small}>{value.contact.name}</AppText></View></View>
        </View>
        <View style={styles.credential}><View style={s.row}><Icon icon={QrCode} size={16} /><AppText style={[s.label, styles.flex]}>{t('ACTIVE CREDENTIAL', 'MÃ XÁC MINH')}</AppText><StatusBadge label={statusLabel} tone={state.canShow ? 'success' : 'warning'} /></View>
          <View style={s.section}><View style={s.row}><AppText style={[s.strong, styles.flex]}>{value.credential.accepted} / {value.credential.allowance} {t('accepted scans', 'lượt quét được chấp nhận')}</AppText><AppText style={s.small}>{state.remaining} {t('remaining', 'lượt còn lại')}</AppText></View>
            <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: value.credential.allowance, now: value.credential.accepted }} style={styles.progress}>{Array.from({ length: value.credential.allowance }, (_, index) => <View key={index} style={[styles.segment, index < value.credential.accepted && styles.accepted]} />)}</View>
            <View style={s.row}><Icon icon={Clock} size={12} /><AppText style={[s.small, styles.flex]}>{t('Issued', 'Cấp lúc')} {scheduleTime(value.credential.issuedAt, language)} · {t('Valid until', 'Có hiệu lực đến')} {scheduleDate(value.credential.validUntil, language)} {scheduleTime(value.credential.validUntil, language)}</AppText></View>
          </View><View style={s.divider} />
          <View style={s.row}><AppText style={s.copy}>{t('Credential token', 'Mã xác minh')}:</AppText><AppText selectable style={styles.token}>{value.credential.token}</AppText></View>
          <AppText style={s.copy}>{t('Allowance', 'Giới hạn')}: {value.credential.allowance} {t('uses. Cannot be regenerated.', 'lượt. Không cấp lại.')}</AppText>
          <View style={styles.warning}><AppText style={styles.warningText}>{t('Accepted scans do not certify that specific people completed the Mission. Reopening this screen does not reset the allowance.', 'Lượt quét được chấp nhận không chứng nhận từng người đã hoàn thành Nhiệm vụ. Mở lại màn hình không đặt lại số lượt.')}</AppText></View>
        </View>
        <View style={s.section}><AppText style={s.label}>{t('CONTACT & SUPPORT', 'LIÊN HỆ & HỖ TRỢ')}</AppText><AppText style={s.strong}>{value.contact.name}</AppText><AppText style={s.copy}>{value.contact.phone}</AppText><AppText style={s.sample}>{t('Sample contact, not callable', 'Liên hệ mẫu, không gọi được')}</AppText></View>
        {mutation.isError && <Feedback title={t('Unable to revoke sample credential', 'Không thu hồi được mã mẫu')} />}
      </>}
    </ScrollView>
    {value && state && <StickyActionBar><Button title={t('Show verification code', 'Hiện mã xác minh')} disabled={!state.canShow || mutation.isPending} onPress={() => { if (credentialState(value.credential).canShow) setShowCode(true); else setNow(Date.now()); }} leading={<Icon icon={ScanLine} size={16} color="#fff" />} style={styles.showButton} textStyle={s.buttonText} /><View style={s.row}><AppText style={[s.small, styles.flex]}>{statusLabel} · {state.remaining} {t('remaining', 'lượt còn lại')}</AppText><Button title={t('Revoke credential', 'Thu hồi mã')} secondary disabled={!state.canShow || mutation.isPending} onPress={() => setRevoke(true)} style={styles.revoke} textStyle={styles.revokeText} /></View></StickyActionBar>}
    <BookingSheet title={t('Sample verification code', 'Mã xác minh mô phỏng')} visible={showCode} onClose={() => setShowCode(false)}><AppText style={s.sample}>{t('Not a scannable credential. No verification is recorded.', 'Không phải mã có thể quét. Không ghi nhận xác minh.')}</AppText><AppText selectable style={styles.token}>{state?.canShow ? value?.credential.token : statusLabel}</AppText></BookingSheet>
    <BookingSheet title={t('Revoke sample credential?', 'Thu hồi mã mô phỏng?')} visible={revoke} onClose={() => { if (!mutation.isPending) setRevoke(false); }}><AppText style={s.copy}>{t('This disables the sample code on this device. Accepted scans and the allowance remain unchanged.', 'Vô hiệu hóa mã mẫu trên thiết bị này. Số lượt đã dùng và giới hạn giữ nguyên.')}</AppText><Button title={t('Confirm revocation', 'Xác nhận thu hồi')} loading={mutation.isPending} disabled={mutation.isPending} onPress={() => { if (!locked.current) { locked.current = true; mutation.mutate(); } }} /><Button title={t('Cancel', 'Hủy')} secondary disabled={mutation.isPending} onPress={() => setRevoke(false)} /></BookingSheet>
  </View></SafeAreaView>;
}
const styles = StyleSheet.create({
  frame: { maxWidth: 430 }, content: { gap: 20 }, flex: { flex: 1, minWidth: 0 }, title: { fontFamily: 'SourceSerif4_600SemiBold', color: theme.entry.deep, fontSize: 20, lineHeight: 24 },
  facts: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 }, fact: { flex: 1, minWidth: 130, gap: 4, borderTopWidth: 1, borderColor: theme.entry.border, paddingTop: 12 },
  credential: { borderWidth: 2, borderColor: '#cde3d5', borderRadius: 8, backgroundColor: '#fff', padding: 16, gap: 14 }, progress: { flexDirection: 'row', gap: 6, height: 6 }, segment: { flex: 1, borderRadius: 3, backgroundColor: '#dce4d5' }, accepted: { backgroundColor: theme.entry.forest },
  token: { fontFamily: 'monospace', color: theme.entry.deep, fontSize: 12, lineHeight: 18, flexShrink: 1 }, warning: { borderTopWidth: 1, borderColor: '#f3deab', paddingTop: 12 }, warningText: { color: '#78540c', fontSize: 11, lineHeight: 18 },
  showButton: { minHeight: 52, paddingVertical: 14, borderRadius: 8 }, revoke: { minHeight: 44, borderWidth: 0, backgroundColor: 'transparent', padding: 8, maxWidth: '50%' }, revokeText: { color: theme.entry.error, fontSize: 11, lineHeight: 16, fontFamily: theme.entry.semibold },
});
