import { useRef, useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import Bookmark from 'lucide-react-native/icons/bookmark';
import Share2 from 'lucide-react-native/icons/share-2';
import Clock from 'lucide-react-native/icons/clock';
import Banknote from 'lucide-react-native/icons/banknote';
import MapPin from 'lucide-react-native/icons/map-pin';
import Check from 'lucide-react-native/icons/check';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import ArrowUpRight from 'lucide-react-native/icons/arrow-up-right';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import ClipboardList from 'lucide-react-native/icons/clipboard-list';
import Info from 'lucide-react-native/icons/info';
import Leaf from 'lucide-react-native/icons/leaf';
import type { LucideIcon } from 'lucide-react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText, Button, Feedback, Loading } from '../../components/ui';
import { HeaderBar, StickyActionBar, formatMoney } from '../../components/ui/catalog';
import { Icon, IconButton } from '../../components/ui/icon';
import { LocationMap } from '../../components/ui/location-map';
import { ConnectivityNotice } from '../../components/ui/connectivity';
import { useRuntime } from '../../providers/session';
import { usePreferences, useTranslation } from '../../providers/preferences';
import { ApiError, errorMessage } from '../../services/api/errors';
import { theme } from '../../theme/tokens';
import { localized, missionContent } from '../missions/content';
import { RemotePhoto } from './discovery-components';
import { parseQuantity, scheduleDate, scheduleDay, scheduleTime, upcomingSchedules, validBookingSelection } from './schedule-model';
import { useExperienceSelection } from './use-experience-selection';
import { ExperienceSchedule } from './experience-schedule';
import { BookingSheet, bookingStyles } from '../booking/components';
import { sampleBookingAdapter, sampleBookingEnabled, sampleExperienceId, sampleSourceExperienceId } from '../booking/sample-booking-adapter';

export function ExperienceDetailScreen() {
  const params = useLocalSearchParams<{ id?: string; occurrenceId?: string; quantity?: string }>();
  const id = typeof params.id === 'string' ? params.id : '';
  return <ExperienceDetail key={id} id={id} initialOccurrence={params.occurrenceId} initialQuantity={params.quantity} />;
}

function ExperienceDetail({ id, initialOccurrence, initialQuantity }: { id: string; initialOccurrence?: string; initialQuantity?: string }) {
  const { api } = useRuntime();
  const { language } = usePreferences();
  const t = useTranslation();
  const [quantity, setQuantity] = useState(parseQuantity(initialQuantity));
  const [occurrenceId, setOccurrenceId] = useState(initialOccurrence ?? '');
  const [day, setDay] = useState('');
  const [busy, setBusy] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const previewNavigating = useRef(false);
  const locked = useRef(false);
  const [actionError, setActionError] = useState('');
  const experience = useQuery({ queryKey: ['public', 'experiences', id], enabled: !!id, queryFn: ({ signal }) => api.experience(id, signal) });
  const occurrences = useQuery({ queryKey: ['public', 'experiences', id, 'occurrences'], enabled: !!id, queryFn: ({ signal }) => api.occurrences(id, signal) });
  const missionId = experience.data?.missionId;
  const mission = useQuery({ queryKey: ['public', 'missions', missionId], enabled: !!missionId, queryFn: ({ signal }) => api.mission(missionId!, signal) });
  const extra = missionContent.experience(id);
  const schedules = upcomingSchedules(occurrences.data ?? [], id);
  const selected = occurrenceId ? schedules.find(item => item.id === occurrenceId) : undefined;
  const activeDay = day || (selected ? scheduleDay(selected.startsAt) : '');
  const quote = useExperienceSelection(id, occurrenceId, quantity, !!selected);
  const valid = !!selected && !!quote.data && !quote.isError && !occurrences.isError && !experience.isError && validBookingSelection(quote.data.experience, quote.data.occurrence, quantity);
  const current = quote.data?.occurrence ?? selected;
  const unitPrice = quote.data?.experience.price ?? experience.data?.price;
  const currency = quote.data?.experience.currency ?? experience.data?.currency ?? 'VND';
  const total = valid && unitPrice !== undefined ? unitPrice * quantity : null;
  const duration = selected ? Math.round((Date.parse(selected.endsAt) - Date.parse(selected.startsAt)) / 60000) : null;
  const scheduleBusy = busy || occurrences.isFetching || occurrences.isError;
  const canPreview = sampleBookingEnabled() && id === sampleSourceExperienceId && experience.isSuccess && !experience.isFetching
    && experience.data.status === 'PUBLISHED' && occurrences.isSuccess && !occurrences.isFetching && !schedules.length;
  const preview = useQuery({
    queryKey: ['sample', 'experience-checkout-preview', sampleExperienceId], enabled: canPreview && previewOpen, retry: false, staleTime: 0,
    queryFn: async ({ signal }) => ({
      experience: await sampleBookingAdapter.experience(sampleExperienceId, signal),
      occurrences: await sampleBookingAdapter.occurrences(sampleExperienceId, signal),
    }),
  });
  const previewSchedule = preview.data && upcomingSchedules(preview.data.occurrences, sampleExperienceId)
    .find(item => validBookingSelection(preview.data.experience, item, quantity));
  const previewReady = canPreview && preview.isSuccess && !preview.isFetching && !!previewSchedule;

  function clearActionError() { setActionError(''); }
  async function continueBooking() {
    if (canPreview && !locked.current && !scheduleBusy) { previewNavigating.current = false; setPreviewOpen(true); return; }
    if (locked.current || !valid || quote.isFetching || scheduleBusy) return;
    locked.current = true; setBusy(true); clearActionError();
    try {
      const fresh = await quote.refetch();
      if (fresh.isError || !fresh.data) throw fresh.error ?? new Error(t('Unable to refresh availability.', 'Không kiểm tra được lịch trống.'));
      if (!validBookingSelection(fresh.data.experience, fresh.data.occurrence, quantity)) throw new Error(t('This selection is no longer available. Choose another schedule or guest count.', 'Lựa chọn này không còn khả dụng. Hãy đổi lịch hoặc số khách.'));
      if (fresh.data.experience.price !== unitPrice || fresh.data.experience.currency !== currency) {
        setActionError(t('The price has changed. Review the updated total before continuing.', 'Giá đã thay đổi. Kiểm tra lại tổng tiền trước khi tiếp tục.')); return;
      }
      router.push({ pathname: '/checkout/[experienceId]', params: { experienceId: id, occurrenceId, quantity: String(quantity) } });
    } catch (error) {
      setActionError(error instanceof ApiError
        ? t('Unable to confirm availability. Please try again.', 'Không xác nhận được lịch trống. Vui lòng thử lại.')
        : errorMessage(error));
    } finally { locked.current = false; setBusy(false); }
  }
  async function share() {
    try { await Share.share({ message: `${experience.data?.title ?? 'EcoTour'}\necotour-alpha://experiences/${encodeURIComponent(id)}` }); }
    catch { setActionError(t('Unable to share this experience.', 'Không chia sẻ được trải nghiệm.')); }
  }

  return <SafeAreaView style={styles.screen}>
    <View style={styles.frame}>
      <HeaderBar title={t('Experience Detail', 'Chi tiết trải nghiệm')} actionSize={44} style={styles.header}
        action={<View style={styles.headerActions}>
          <IconButton icon={Share2} size={17} style={styles.iconAction} label={t('Share experience', 'Chia sẻ trải nghiệm')} disabled={!experience.data} onPress={() => { void share(); }} />
          <IconButton icon={Bookmark} size={17} style={[styles.iconAction, styles.disabled]} label={t('Save experience unavailable', 'Chưa thể lưu trải nghiệm')} disabled onPress={() => undefined} />
        </View>} />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <ConnectivityNotice />
        {!id ? <Feedback title={t('Experience not found', 'Không tìm thấy trải nghiệm')} /> : experience.isPending ? <Loading />
          : experience.isError ? <View style={styles.section}><Feedback title={t('Unable to load experience', 'Không tải được trải nghiệm')} retrySize="compact" retry={() => { void experience.refetch(); }} /></View>
          : experience.data && <>
            <RemotePhoto uri={extra?.imageUrl} label={experience.data.title} style={styles.hero}>
              <Svg pointerEvents="none" style={StyleSheet.absoluteFill} width="100%" height="100%">
                <Defs><LinearGradient id="experience-shade" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0" stopColor="#012d1d" stopOpacity={0} /><Stop offset="0.5" stopColor="#012d1d" stopOpacity={0.3} /><Stop offset="1" stopColor="#012d1d" stopOpacity={0.9} />
                </LinearGradient></Defs>
                <Rect width="100%" height="100%" fill="url(#experience-shade)" />
              </Svg>
              <View style={styles.heroTop}>{extra && <View style={styles.heroBadge}><Icon icon={Leaf} size={12} color={theme.entry.mint} /><AppText style={styles.heroBadgeText}>{localized(extra.category, language)} · {t('Sample', 'Mẫu')}</AppText></View>}</View>
              <View style={styles.heroCopy}>
                {mission.data && <Pressable accessibilityRole="link" onPress={() => router.push({ pathname: '/missions/[id]', params: { id: mission.data.id } })} style={styles.missionLink}>
                  <Icon icon={Leaf} size={12} color="#a5d0b9" /><AppText style={styles.heroMeta}>{t('Mission', 'Nhiệm vụ')}: {mission.data.title}</AppText><Icon icon={ChevronRight} size={12} color="#a5d0b9" />
                </Pressable>}
                <AppText accessibilityRole="header" style={styles.heroTitle}>{experience.data.title}</AppText>
                {extra && <AppText style={styles.heroSubtitle}>{localized(extra.subtitle, language)}</AppText>}
              </View>
            </RemotePhoto>

            <View style={styles.section}>
              <View style={styles.specs}>
                <ExperienceFact icon={Clock} label={t('DURATION', 'THỜI LƯỢNG')} value={duration !== null ? `${duration} ${t('minutes', 'phút')}\n(${scheduleTime(selected!.startsAt, language)} - ${scheduleTime(selected!.endsAt, language)})` : t('Select a time', 'Chọn giờ diễn ra')} />
                <ExperienceFact icon={Banknote} label={t('STANDARD PRICE', 'GIÁ CHUẨN')} value={formatMoney(experience.data.price, experience.data.currency, language)} detail={t('per guest', 'mỗi khách')} />
              </View>
              {extra && <>
                <View style={styles.spot}>
                  <View style={styles.factIcon}><Icon icon={MapPin} size={16} color={theme.entry.error} /></View>
                  <View style={styles.flex}><AppText style={styles.caption}>{t('EXPERIENCE LOCATION', 'ĐIỂM TRẢI NGHIỆM')}</AppText><AppText style={styles.strong}>{localized(extra.spotName, language)}</AppText><SampleLabel /></View>
                  <Button title={t('View Spot', 'Xem Spot')} secondary onPress={() => router.push({ pathname: '/spots/[id]', params: { id: extra.spotId } })} trailing={<Icon icon={ArrowUpRight} size={11} />} style={styles.smallButton} textStyle={styles.smallButtonText} />
                </View>
                <View style={styles.hostCard}>
                  <View style={styles.avatar}><AppText style={styles.initials}>CL</AppText></View>
                  <View style={styles.flex}><AppText style={styles.host}>{localized(extra.hostName, language)}</AppText><AppText style={styles.meta}>{t('Local farming host', 'Host nông nghiệp địa phương')}</AppText><SampleLabel /></View>
                  <Button title={t('Host Profile', 'Hồ sơ Host')} secondary onPress={() => router.push({ pathname: '/buddies/[id]', params: { id: extra.hostProfileId } })} trailing={<Icon icon={ChevronRight} size={11} />} style={styles.smallButton} textStyle={styles.smallButtonText} />
                </View>
              </>}

              <View style={styles.narrative}>
                <DetailHeading title={t('About the experience & Highlights', 'Mô tả thực địa & Điểm nổi bật')} />
                <AppText style={styles.copy}>{experience.data.description ?? t('The host has not added a description yet.', 'Host chưa bổ sung mô tả.')}</AppText>
                {extra && <>
                  <View style={styles.inclusions}>
                    <View style={styles.inline}><Icon icon={ClipboardList} size={14} /><AppText style={styles.inclusionTitle}>{t('WHAT IS INCLUDED', 'TRẢI NGHIỆM BAO GỒM')}</AppText><SampleLabel /></View>
                    {extra.includes.map((item, i) => <View key={i} style={styles.inline}><Icon icon={Check} size={13} /><AppText style={[styles.inclusionCopy, styles.flex]}>{localized(item, language)}</AppText></View>)}
                  </View>
                  <View style={styles.preparation}><Icon icon={Info} size={17} color={theme.entry.error} /><View style={styles.flex}>
                    <View style={styles.inline}><AppText style={styles.strong}>{t('Prepare for your visit', 'Lưu ý chuẩn bị')}</AppText><SampleLabel /></View>
                    <AppText style={styles.meta}>{localized(extra.preparation, language)}</AppText>
                  </View></View>
                </>}
              </View>

              <View style={styles.bookingTool}>
                <View style={styles.inline}><Icon icon={CalendarDays} size={16} color={theme.entry.deep} /><AppText accessibilityRole="header" style={styles.scheduleTitle}>{t('Schedule & Availability', 'Lịch trải nghiệm & Suất diễn ra')}</AppText></View>
                <AppText style={styles.meta}>{t('Vietnam time (UTC+7)', 'Giờ Việt Nam (UTC+7)')}</AppText>
                {occurrences.isPending && <Loading />}
                {occurrences.isError && <Feedback title={t('Unable to load schedules', 'Không tải được lịch')} retrySize="compact" retry={() => { void occurrences.refetch(); }} />}
                {occurrences.isSuccess && !schedules.length && <Feedback title={t('No upcoming schedules', 'Chưa có lịch sắp tới')} retrySize="compact" retry={() => { void occurrences.refetch(); }} />}
                {!!occurrences.data && <ExperienceSchedule schedules={schedules} date={activeDay} occurrenceId={occurrenceId} quantity={quantity} capacity={current?.capacity} disabled={scheduleBusy}
                  onDateChange={date => { if (date !== activeDay) { setDay(date); setOccurrenceId(''); clearActionError(); } }}
                  onOccurrenceChange={next => { setOccurrenceId(next); clearActionError(); }}
                  onQuantityChange={next => { setQuantity(next); clearActionError(); }} />}
                {!!occurrenceId && !selected && <Feedback title={t('Your selected schedule is no longer available', 'Lịch đã chọn không còn khả dụng')} message={t('Choose another date or time.', 'Chọn ngày hoặc giờ khác.')} />}
                {quote.isFetching && <Loading message={t('Refreshing price and availability...', 'Đang cập nhật giá và lịch trống...')} />}
                {quote.isError && <Feedback title={t('Unable to refresh selection', 'Không cập nhật được lựa chọn')} retrySize="compact" retry={() => { void quote.refetch(); }} />}
                {selected && quote.isSuccess && !valid && <Feedback title={t('Selection unavailable', 'Lựa chọn không khả dụng')} message={t('Choose another schedule or reduce the guest count.', 'Chọn lịch khác hoặc giảm số khách.')} retrySize="compact" retry={() => { void occurrences.refetch(); void quote.refetch(); }} />}
                {total !== null && !quote.isFetching && <View style={styles.subtotal}><AppText style={styles.meta}>{formatMoney(unitPrice!, currency, language)} × {quantity}</AppText><AppText style={styles.strong}>{formatMoney(total, currency, language)}</AppText></View>}
                {!!actionError && <AppText accessibilityRole="alert" style={styles.error}>{actionError}</AppText>}
              </View>

              <View style={styles.buddy}><View style={styles.inline}><AppText style={[styles.caption, styles.flex]}>{t('OPTIONAL LOCAL BUDDY', 'DỊCH VỤ ĐỒNG HÀNH BỔ SUNG')}</AppText><AppText style={styles.unavailable}>{t('Unavailable', 'Chưa khả dụng')}</AppText></View>
                <View style={styles.inline}><View accessibilityRole="checkbox" accessibilityLabel={t('Add a local Buddy', 'Thêm Buddy đồng hành')} accessibilityState={{ checked: false, disabled: true }} style={styles.checkbox} />
                  <View style={styles.flex}><AppText style={styles.strong}>{t('Add a local Buddy', 'Ghép đôi Buddy bản địa')}</AppText><AppText style={styles.meta}>{t('Buddy add-ons are not available for this booking yet.', 'Hiện chưa hỗ trợ đặt thêm Buddy cho trải nghiệm này.')}</AppText></View>
                </View>
              </View>

              <View style={styles.narrative}>
                <DetailHeading title={t('Meeting Point & Map', 'Hướng dẫn điểm hẹn & Bản đồ')} />
                <LocationMap query={extra?.mapSearch} label={extra ? localized(extra.area, language) : t('Meeting point not provided', 'Chưa có điểm hẹn')} sample={!!extra} />
                <View style={styles.meetingNote}><Icon icon={MapPin} size={15} color={theme.entry.deep} /><AppText style={[styles.meta, styles.flex]}>{t('Confirm the exact meeting point with your host before travelling.', 'Xác nhận điểm hẹn chính xác với host trước khi di chuyển.')}</AppText></View>
              </View>
              <View style={styles.narrative}>
                <DetailHeading title={t('Guest Reviews', 'Đánh giá từ du khách')} />
                {extra ? extra.reviews.map(review => <View key={review.id} style={styles.review}>
                  <View style={styles.inline}><View style={styles.reviewAvatar}><AppText style={styles.reviewInitials}>{review.name.split(/\s+/).map(word => word[0]).join('').slice(0, 2)}</AppText></View><View style={styles.flex}><AppText style={styles.strong}>{review.name}</AppText><SampleLabel /></View></View>
                  <AppText style={styles.reviewCopy}>{localized(review.copy, language)}</AppText>
                </View>) : <AppText style={styles.copy}>{t('Reviews are not available yet.', 'Chưa có đánh giá.')}</AppText>}
              </View>
            </View>
          </>}
      </ScrollView>
      {experience.data && <StickyActionBar style={styles.footer}>
        <View style={styles.totalCopy}><AppText style={styles.caption}>{t('ESTIMATED TOTAL', 'TỔNG TIỀN DỰ KIẾN')}</AppText><AppText style={[styles.total, (total === null || quote.isFetching) && styles.totalPlaceholder]}>{total !== null && !quote.isFetching ? formatMoney(total, currency, language) : canPreview ? t('Sample checkout available', 'Có thể thử đặt chỗ mẫu') : t('Select a schedule', 'Chọn lịch diễn ra')}</AppText><AppText style={styles.meta}>{quantity} {t('guest(s)', 'khách')}</AppText></View>
        <Button title={t('Continue booking', 'Tiếp tục đặt chỗ')} disabled={(!valid && !canPreview) || quote.isFetching || scheduleBusy} loading={busy} onPress={() => { void continueBooking(); }} trailing={<Icon icon={ArrowUpRight} size={14} color="#fff" />} style={styles.continue} textStyle={styles.continueText} />
      </StickyActionBar>}
      <BookingSheet title={t('Sample checkout', 'Đặt chỗ mẫu')} visible={previewOpen} onClose={() => setPreviewOpen(false)}>
        <AppText style={bookingStyles.copy}>{t('There are no upcoming real schedules. Continue with a sample date and price. No real reservation or payment will be made.', 'Chưa có lịch thật sắp tới. Tiếp tục với ngày và giá mẫu. Không đặt chỗ hay thanh toán thật.')}</AppText>
        {preview.isFetching && <Loading />}
        {preview.isError && <Feedback title={t('Unable to load sample checkout', 'Không tải được đặt chỗ mẫu')} retrySize="compact" retry={() => { void preview.refetch(); }} />}
        {previewReady && preview.data && previewSchedule && <>
          <AppText style={bookingStyles.strong}>{preview.data.experience.title}</AppText>
          <AppText style={bookingStyles.copy}>{scheduleDate(previewSchedule.startsAt, language)} · {scheduleTime(previewSchedule.startsAt, language)} - {scheduleTime(previewSchedule.endsAt, language)} (UTC+7)</AppText>
          <AppText style={bookingStyles.copy}>{formatMoney(preview.data.experience.price, preview.data.experience.currency, language)} × {quantity} {t('guest(s)', 'khách')}</AppText>
          <AppText style={bookingStyles.strong}>{t('Sample total', 'Tổng tiền mẫu')}: {formatMoney(preview.data.experience.price * quantity, preview.data.experience.currency, language)}</AppText>
        </>}
        {preview.isSuccess && !preview.isFetching && !previewReady && <Feedback title={t('Sample selection unavailable', 'Lựa chọn mẫu không khả dụng')} message={t('Return to the experience to review availability and guest count.', 'Quay lại trải nghiệm để kiểm tra lịch và số khách.')} />}
        <Button title={t('Open sample checkout', 'Mở đặt chỗ mẫu')} disabled={!previewReady} style={bookingStyles.button} textStyle={bookingStyles.buttonText} onPress={() => {
          if (!previewReady || !previewSchedule || !preview.data || !validBookingSelection(preview.data.experience, previewSchedule, quantity) || previewNavigating.current) return;
          previewNavigating.current = true; setPreviewOpen(false);
          router.push({ pathname: '/checkout/[experienceId]', params: { experienceId: sampleExperienceId, occurrenceId: previewSchedule.id, quantity: String(quantity) } });
        }} />
      </BookingSheet>
    </View>
  </SafeAreaView>;
}

function SampleLabel() {
  const t = useTranslation();
  return <AppText style={styles.sample}>{t('Sample', 'Dữ liệu mẫu')}</AppText>;
}
function DetailHeading({ title }: { title: string }) {
  return <View style={styles.headingRow}><AppText accessibilityRole="header" style={styles.heading}>{title}</AppText><View style={styles.rule} /></View>;
}
function ExperienceFact({ icon, label, value, detail }: { icon: LucideIcon; label: string; value: string; detail?: string }) {
  return <View style={styles.spec}><View style={styles.factIcon}><Icon icon={icon} size={16} color={theme.entry.deep} /></View><View style={styles.flex}><AppText style={styles.caption}>{label}</AppText><AppText style={styles.strong}>{value}</AppText>{detail && <AppText style={styles.meta}>{detail}</AppText>}</View></View>;
}

const styles = StyleSheet.create({
  totalPlaceholder: { fontSize: 14, lineHeight: 20 },
  screen: { flex: 1, backgroundColor: theme.entry.background }, frame: { flex: 1, width: '100%', maxWidth: 480, alignSelf: 'center' },
  content: { paddingBottom: 24 }, flex: { flex: 1, minWidth: 0 }, header: { paddingHorizontal: 12, gap: 6 }, headerActions: { flexDirection: 'row', gap: 4 }, iconAction: { width: 44, height: 44, minHeight: 44, minWidth: 44 }, disabled: { opacity: 0.4 },
  hero: { minHeight: 292.5, width: '100%', justifyContent: 'space-between' }, heroTop: { paddingHorizontal: 16, paddingTop: 13 }, heroBadge: { flexDirection: 'row', gap: 6, alignItems: 'center', alignSelf: 'flex-start', maxWidth: '100%', borderRadius: 20, borderWidth: 1, borderColor: '#ffffff1a', backgroundColor: '#1b4332e6', paddingHorizontal: 12, paddingVertical: 5 },
  heroBadgeText: { flexShrink: 1, fontFamily: theme.entry.medium, color: theme.entry.mint, fontSize: 11, lineHeight: 16.5 }, heroCopy: { padding: 16, gap: 4 },
  missionLink: { minHeight: 34, flexDirection: 'row', alignItems: 'center', gap: 4 }, heroMeta: { flexShrink: 1, fontFamily: theme.entry.medium, fontSize: 11, lineHeight: 16.5, color: '#a5d0b9' }, heroTitle: { fontFamily: 'SourceSerif4_700Bold', fontSize: 24, lineHeight: 30, color: '#fff' }, heroSubtitle: { fontSize: 12, lineHeight: 16, color: '#ffffffcc' },
  section: { padding: 16, gap: 16 }, specs: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 }, spec: { flex: 1, minWidth: 135, minHeight: 90, padding: 13, gap: 10, flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 8, borderWidth: 1, borderColor: '#dadad799' },
  factIcon: { width: 32, height: 32, borderRadius: 8, backgroundColor: theme.entry.input, justifyContent: 'center', alignItems: 'center' },
  spot: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 13, backgroundColor: '#fff', borderRadius: 8, borderWidth: 1, borderColor: '#dadad799' }, hostCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 15, backgroundColor: '#fff', borderRadius: 8, borderWidth: 1, borderColor: '#dadad799' },
  caption: { fontSize: 10, lineHeight: 15, color: theme.entry.text }, strong: { fontFamily: theme.entry.semibold, fontSize: 12, lineHeight: 16, color: '#1a1c1a' }, meta: { fontSize: 11, lineHeight: 17, color: theme.entry.text }, sample: { fontFamily: theme.entry.medium, fontSize: 10, lineHeight: 15, color: '#715015' },
  smallButton: { minHeight: 34, maxWidth: 100, paddingHorizontal: 8, paddingVertical: 8, gap: 2, borderWidth: 0, borderRadius: 6, backgroundColor: theme.entry.input }, smallButtonText: { fontFamily: theme.entry.semibold, fontWeight: 'normal', fontSize: 11, lineHeight: 16.5, color: theme.entry.deep },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: theme.entry.forest, alignItems: 'center', justifyContent: 'center' }, initials: { fontFamily: 'SourceSerif4_700Bold', fontSize: 18, lineHeight: 28, color: theme.entry.mint }, host: { fontFamily: 'SourceSerif4_700Bold', fontSize: 14, lineHeight: 20, color: '#1a1c1a' },
  narrative: { gap: 12 }, headingRow: { flexDirection: 'row', alignItems: 'center', gap: 8 }, heading: { flexShrink: 1, fontFamily: 'SourceSerif4_700Bold', fontSize: 16, lineHeight: 24, color: theme.entry.deep }, rule: { flex: 1, minWidth: 12, height: 1, backgroundColor: '#dadad7' },
  copy: { fontSize: 12, lineHeight: 19.5, color: theme.entry.text }, inclusions: { padding: 15, gap: 10, backgroundColor: theme.entry.surface, borderRadius: 8, borderWidth: 1, borderColor: '#dadad766' }, inline: { flexDirection: 'row', alignItems: 'center', gap: 8 }, inclusionTitle: { flex: 1, fontFamily: 'SourceSerif4_600SemiBold', fontSize: 12, lineHeight: 16, color: theme.entry.deep }, inclusionCopy: { fontSize: 12, lineHeight: 16, color: theme.entry.text },
  preparation: { padding: 13, flexDirection: 'row', alignItems: 'flex-start', gap: 10, borderRadius: 8, backgroundColor: '#fff', borderWidth: 1, borderColor: '#dadad799' },
  bookingTool: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#dadad7b3', borderRadius: 8, padding: 16, gap: 14 }, scheduleTitle: { flexShrink: 1, fontFamily: 'SourceSerif4_700Bold', fontSize: 14, lineHeight: 20, color: theme.entry.deep },
  subtotal: { padding: 12, backgroundColor: theme.entry.surface, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8, borderRadius: 6 }, error: { color: theme.entry.error, fontSize: 12, lineHeight: 18 },
  buddy: { padding: 13, gap: 10, borderRadius: 8, backgroundColor: '#fff', borderWidth: 1, borderColor: '#dadad799' }, unavailable: { fontSize: 10, lineHeight: 15, color: theme.entry.error }, checkbox: { width: 16, height: 16, borderRadius: 3, borderWidth: 1, borderColor: '#aab3ac', backgroundColor: theme.entry.surface },
  meetingNote: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 }, review: { padding: 15, gap: 8, borderRadius: 8, backgroundColor: '#fff', borderWidth: 1, borderColor: '#dadad799' }, reviewAvatar: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: '#e8e8e5' }, reviewInitials: { fontFamily: 'SourceSerif4_700Bold', fontSize: 12, lineHeight: 16, color: theme.entry.deep }, reviewCopy: { fontSize: 12, lineHeight: 19.5, fontStyle: 'italic', color: theme.entry.text },
  footer: { paddingHorizontal: 16, paddingTop: 13, paddingBottom: 12, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12, backgroundColor: theme.entry.background, borderTopColor: '#dadad7cc' }, totalCopy: { flex: 1, minWidth: 110 }, total: { fontFamily: 'SourceSerif4_700Bold', fontSize: 18, lineHeight: 28, color: theme.entry.deep }, continue: { minHeight: 48, maxWidth: '54%', paddingVertical: 12, paddingHorizontal: 14, gap: 8, borderRadius: 8, backgroundColor: theme.entry.deep }, continueText: { fontFamily: 'SourceSerif4_600SemiBold', fontWeight: 'normal', fontSize: 14, lineHeight: 20 },
});
