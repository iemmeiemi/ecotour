import { Pressable, StyleSheet, View } from 'react-native';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import type { LucideIcon } from 'lucide-react-native';
import BadgeCheck from 'lucide-react-native/icons/badge-check';
import Pencil from 'lucide-react-native/icons/pencil';
import Ticket from 'lucide-react-native/icons/ticket';
import History from 'lucide-react-native/icons/rotate-ccw-clock';
import Languages from 'lucide-react-native/icons/languages';
import Banknote from 'lucide-react-native/icons/banknote';
import Info from 'lucide-react-native/icons/info';
import Check from 'lucide-react-native/icons/check';
import Footprints from 'lucide-react-native/icons/footprints';
import House from 'lucide-react-native/icons/house';
import ShieldCheck from 'lucide-react-native/icons/shield-check';
import LogOut from 'lucide-react-native/icons/log-out';
import { Icon } from '../../components/ui/icon';
import { Feedback, Loading } from '../../components/ui';
import { ConnectivityNotice, DataFreshness } from '../../components/ui/connectivity';
import { useSession } from '../../providers/session';
import { usePreferences, useTranslation } from '../../providers/preferences';
import { afterLogout } from '../../navigation/backstack';
import { theme } from '../../theme/tokens';
import { EntryButton, EntryText } from '../../components/ui/entry';
import { MockBadge, SectionHeading, SettingsRow, TravelerCard, TravelerShell, travelerStyles, unavailable } from './components';
import { useProfileExtras, useTravelerProfile } from './queries';
import { errorMessage } from '../../services/api/errors';
import { initials } from './profile-model';

export function ProfileScreen() {
  const { session } = useSession();
  const profile = useTravelerProfile();
  const extras = useProfileExtras();
  const preferences = usePreferences();
  const t = useTranslation();
  const details = extras.data?.data;
  const user = profile.data;
  const role = user?.role;
  const unavailableScreen = (title: string) => unavailable(title, t('This screen is not available yet.', 'Màn hình này chưa khả dụng.'));
  return <TravelerShell active="profile">
    <ConnectivityNotice />
    {profile.isPending && <Loading />}
    {profile.isError && <Feedback title={t('Unable to load profile', 'Không thể tải hồ sơ')} message={errorMessage(profile.error)} retry={() => { void profile.refetch(); }} />}
    {user && <TravelerCard>
      <View style={styles.decoration} />
      <View style={styles.identity}><View style={styles.avatar}><EntryText style={styles.initials}>{initials(user.displayName)}</EntryText></View>
        <View style={styles.identityCopy}><EntryText accessibilityRole="header" style={styles.name}>{user.displayName}</EntryText><EntryText style={styles.email}>{user.email}</EntryText>
          <EntryText style={styles.roleLabel}>{t('Account role', 'Vai trò tài khoản')}: {role}</EntryText>
        </View>
      </View>
      {details && <View style={styles.sampleIdentity}><MockBadge source={extras.data!.source} />
        {details.explorerLabel && <View style={styles.badgeRow}><Icon icon={BadgeCheck} size={theme.icon.compactSize} color={theme.entry.forest} /><EntryText style={styles.explorer}>{details.explorerLabel}</EntryText></View>}
        <EntryText style={travelerStyles.small}>{t('Member since', 'Thành viên từ')} {details.memberSince ?? '—'} · {details.communityLabel ?? '—'}</EntryText>
      </View>}
      <View style={styles.editRow}><EntryText style={styles.email}>{t('Profile completeness', 'Hoàn thiện hồ sơ')}: {details?.completenessPercent == null ? '—' : `${details.completenessPercent}%`}</EntryText>
        <EntryButton title={t('Edit Profile', 'Sửa hồ sơ')} onPress={() => unavailableScreen(t('Edit Profile', 'Sửa hồ sơ'))} style={styles.edit} textStyle={styles.editText} leading={<Icon icon={Pencil} size={theme.icon.compactSize} color={theme.entry.forest} />} />
      </View>
    </TravelerCard>}
    <View style={travelerStyles.section}>
      <SectionHeading title={t('MY ACTIVITY', 'HOẠT ĐỘNG CỦA TÔI')} detail={t('Activity overview', 'Tổng quan hoạt động')} />
      {extras.isPending && <Loading />}
      {extras.isError && <Feedback title={t('Unable to load activity details', 'Không thể tải chi tiết hoạt động')} message={errorMessage(extras.error)} retry={() => { void extras.refetch(); }} />}
      {details && <><MockBadge source={extras.data!.source} /><TravelerCard style={styles.rows}>
        <SettingsRow icon={Ticket} title={t('My Bookings', 'Đặt chỗ của tôi')} description={t('Tours and hosted experiences', 'Tour và trải nghiệm có hướng dẫn')} value="" onPress={() => router.push('/bookings')} />
        <SettingsRow icon={History} title={t('Activity History', 'Lịch sử hoạt động')} description={t('Your chronological activity log', 'Nhật ký hoạt động theo thời gian')} value={`${details.historyLogs ?? '—'} ${t('Logs', 'bản ghi')}`} onPress={() => unavailableScreen(t('Activity History', 'Lịch sử hoạt động'))} />
        <SettingsRow icon={BadgeCheck} title={t('Eco Passport Journal', 'Nhật ký hộ chiếu Eco')} description={t('Impact highlights and milestones', 'Dấu ấn tác động và cột mốc')} value={`${details.passportBadges ?? '—'} ${t('Badges', 'huy hiệu')}`} onPress={() => unavailableScreen(t('Eco Passport', 'Hộ chiếu Eco'))} />
      </TravelerCard></>}
      {!details && <SettingsRow icon={Ticket} title={t('My Bookings', 'Đặt chỗ của tôi')} description={t('Your reservations', 'Các đặt chỗ của bạn')} value="" onPress={() => router.push('/bookings')} />}
    </View>
    <View style={travelerStyles.section}>
      <SectionHeading title={t('PREFERENCES', 'TÙY CHỌN')} detail={t('Regional settings', 'Thiết lập khu vực')} />
      <TravelerCard>
        <PreferenceTitle icon={Languages} title={t('App Language', 'Ngôn ngữ ứng dụng')} detail={preferences.language === 'en' ? 'English' : 'Tiếng Việt'} />
        <View style={styles.segment}>
          <Selection title="English" selected={preferences.language === 'en'} disabled={!preferences.ready || preferences.saving} onPress={() => { void preferences.update({ language: 'en' }); }} />
          <Selection title="Tiếng Việt" selected={preferences.language === 'vi'} disabled={!preferences.ready || preferences.saving} onPress={() => { void preferences.update({ language: 'vi' }); }} />
        </View>
        <View style={styles.divider} />
        <PreferenceTitle icon={Banknote} title={t('Display Currency', 'Tiền tệ hiển thị')} detail={t('Device preference', 'Tùy chọn trên thiết bị')} />
        <View style={styles.segment}>
          <Selection title="VND (₫)" selected={preferences.currency === 'VND'} disabled={!preferences.ready || preferences.saving} onPress={() => { void preferences.update({ currency: 'VND' }); }} />
          <Selection title="USD ($)" selected={preferences.currency === 'USD'} disabled={!preferences.ready || preferences.saving} onPress={() => { void preferences.update({ currency: 'USD' }); }} />
        </View>
        <View style={styles.notice}><Icon icon={Info} size={theme.icon.compactSize} color={theme.entry.forest} /><EntryText style={styles.noticeText}>{t('Display currency is for browsing and estimation only. Bookings keep their contracted currency. Live exchange rates are not available yet.', 'Tiền tệ hiển thị chỉ dùng để tham khảo. Đặt chỗ giữ nguyên đơn vị tiền tệ theo hợp đồng. Tỷ giá trực tiếp chưa khả dụng.')}</EntryText></View>
        {preferences.saving && <EntryText accessibilityLiveRegion="polite">{t('Saving preferences…', 'Đang lưu tùy chọn…')}</EntryText>}
        {preferences.error && <Feedback title={t('Preferences could not be saved', 'Không thể lưu tùy chọn')} message={preferences.error} />}
      </TravelerCard>
    </View>
    <View style={travelerStyles.section}>
      <SectionHeading title={t('ACCOUNT & ROLES', 'TÀI KHOẢN & VAI TRÒ')} />
      <TravelerCard>
        <PreferenceTitle icon={ShieldCheck} title={t('Workspace Role Switcher', 'Vai trò không gian làm việc')} />
        {user && <View style={styles.activeRole}><View style={styles.roleIcon}><Icon icon={role === 'TRAVELER' ? Footprints : role === 'HOST' ? House : ShieldCheck} size={theme.icon.compactSize} color="#fff" /></View>
          <View style={styles.roleCopy}><EntryText style={styles.roleTitle}>{role === 'HOST' ? t('Host', 'Chủ dịch vụ') : role === 'ADMIN' ? t('Administrator', 'Quản trị viên') : t('Traveler / Field Explorer', 'Du khách / Nhà khám phá')}</EntryText>
            <EntryText style={travelerStyles.small}>{t('Role confirmed by your account', 'Vai trò được xác nhận từ tài khoản')}</EntryText></View>
          <Icon icon={Check} size={theme.icon.compactSize} color={theme.entry.forest} />
        </View>}
        <View style={styles.unavailableRole}><Icon icon={House} color={theme.entry.muted} /><View style={styles.roleCopy}><EntryText style={styles.roleTitle}>{t('Host Workspace', 'Không gian chủ dịch vụ')}</EntryText><EntryText style={travelerStyles.small}>{t('Workspace switching is not available yet.', 'Chuyển không gian làm việc chưa khả dụng.')}</EntryText></View></View>
        <View style={styles.notice}><Icon icon={ShieldCheck} size={theme.icon.compactSize} color={theme.entry.error} /><EntryText style={styles.noticeText}>{t('Role access is verified by EcoTour Operations. Users cannot self-grant unauthorized partner roles.', 'Quyền truy cập được EcoTour xác minh. Người dùng không thể tự cấp vai trò đối tác.')}</EntryText></View>
        <View style={styles.divider} />
        <EntryButton title={t('Log Out', 'Đăng xuất')} secondary onPress={() => { void session.logout(); afterLogout(); }} style={styles.logout} textStyle={styles.logoutText} leading={<Icon icon={LogOut} size={theme.icon.compactSize} color={theme.entry.error} />} />
        <EntryText style={styles.version}>EcoTour Mobile v{Constants.expoConfig?.version ?? '—'} (Alpha)</EntryText>
      </TravelerCard>
    </View>
    {profile.dataUpdatedAt > 0 && <DataFreshness updatedAt={profile.dataUpdatedAt} fetching={profile.isFetching} stale={profile.isStale} />}
  </TravelerShell>;
}
function PreferenceTitle({ icon, title, detail }: { icon: LucideIcon; title: string; detail?: string }) {
  return <View style={styles.preferenceTitle}><Icon icon={icon} size={theme.icon.compactSize} color={theme.entry.forest} /><EntryText style={styles.preferenceLabel}>{title}</EntryText>{detail && <EntryText style={travelerStyles.small}>{detail}</EntryText>}</View>;
}
function Selection({ title, selected, disabled, onPress }: { title: string; selected: boolean; disabled: boolean; onPress: () => void }) {
  return <Pressable accessibilityRole="radio" accessibilityLabel={title} accessibilityState={{ selected, checked: selected, disabled }} onPress={onPress} disabled={disabled}
    style={[styles.selection, { alignItems: 'center', justifyContent: 'center', paddingVertical: 12 }, selected && styles.selected, disabled && { opacity: 0.55 }]}>
    <EntryText style={[styles.selectionText, selected && styles.selectedText]}>{selected ? `✓ ${title}` : title}</EntryText>
  </Pressable>;
}
const styles = StyleSheet.create({
  decoration: { position: 'absolute', width: 112, height: 112, borderRadius: 56, top: -40, right: -40, backgroundColor: '#1b43320d' },
  identity: { flexDirection: 'row', alignItems: 'flex-start', gap: 14 }, avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: theme.entry.forest, borderWidth: 2, borderColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  initials: { color: theme.entry.mint, fontFamily: 'SourceSerif4_700Bold', fontSize: 20, lineHeight: 28 }, identityCopy: { flex: 1, gap: 2 }, name: { fontFamily: theme.entry.bold, fontSize: 16, lineHeight: 24, color: theme.entry.ink },
  email: { fontSize: 12, lineHeight: 18 }, roleLabel: { fontSize: 11, lineHeight: 17, color: theme.entry.forest }, sampleIdentity: { gap: 6 }, badgeRow: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  explorer: { fontFamily: theme.entry.semibold, fontSize: 10, lineHeight: 15, color: theme.entry.deep, backgroundColor: theme.entry.mint, borderRadius: 99, paddingHorizontal: 8, paddingVertical: 2 },
  editRow: { borderTopWidth: 1, borderColor: theme.entry.input, paddingTop: 14, flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between', alignItems: 'center' }, edit: { backgroundColor: theme.entry.surface, borderWidth: 1, borderColor: theme.entry.border, borderRadius: 8, minHeight: 48, paddingHorizontal: 12 }, editText: { color: theme.entry.deep, fontSize: 12, lineHeight: 16 },
  rows: { padding: 0, gap: 0 }, preferenceTitle: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }, preferenceLabel: { fontFamily: theme.entry.semibold, color: theme.entry.ink, fontSize: 12, lineHeight: 18, flex: 1 },
  segment: { flexDirection: 'row', gap: 4, padding: 4, borderRadius: 10, backgroundColor: theme.entry.input, marginTop: -8 }, selection: { flex: 1, minHeight: 48, borderRadius: 8, backgroundColor: 'transparent', paddingHorizontal: 8 }, selected: { backgroundColor: theme.entry.forest }, selectionText: { color: theme.entry.text, fontSize: 12, lineHeight: 18 }, selectedText: { color: '#fff' },
  divider: { height: 1, backgroundColor: theme.entry.input }, notice: { flexDirection: 'row', gap: 8, backgroundColor: theme.entry.input, borderRadius: 8, padding: 12, alignItems: 'flex-start' }, noticeText: { fontSize: 11, lineHeight: 18, flex: 1 },
  activeRole: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderWidth: 2, borderColor: theme.entry.forest, backgroundColor: '#c1ecd433', borderRadius: 12 }, roleIcon: { width: 32, height: 32, borderRadius: 8, backgroundColor: theme.entry.forest, alignItems: 'center', justifyContent: 'center' }, roleCopy: { flex: 1, gap: 4 }, roleTitle: { fontFamily: theme.entry.semibold, fontSize: 12, lineHeight: 18, color: theme.entry.ink },
  unavailableRole: { flexDirection: 'row', gap: 10, alignItems: 'center', backgroundColor: theme.entry.surface, borderWidth: 1, borderColor: theme.entry.border, borderRadius: 12, padding: 13 },
  logout: { backgroundColor: 'transparent', borderWidth: 1, borderColor: '#a7373b66', minHeight: 48 }, logoutText: { color: theme.entry.error, fontSize: 12, lineHeight: 18 }, version: { textAlign: 'center', color: theme.entry.muted, fontSize: 11, lineHeight: 17 },
});
