import { Image, Pressable, StyleSheet, View, type ImageSourcePropType, type StyleProp, type ViewStyle } from 'react-native';
import type React from 'react';
import type { LucideIcon } from 'lucide-react-native';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import { router } from 'expo-router';
import { AppText, Button } from '.';
import { Icon, IconButton } from './icon';
import { theme } from '../../theme/tokens';
import { usePreferences, useTranslation } from '../../providers/preferences';

export function HeaderBar({ title, action, onBack, actionSize = 48, style }: { title: string; action?: React.ReactNode; onBack?: () => void; actionSize?: number; style?: StyleProp<ViewStyle> }) {
  const t = useTranslation();
  return <View style={[catalogStyles.header, style]}>
    <IconButton icon={ArrowLeft} size={actionSize < 48 ? 16 : 20} style={{ width: actionSize, height: actionSize, minWidth: actionSize, minHeight: actionSize }} label={t('Go back', 'Quay lại')} onPress={onBack ?? (() => router.canGoBack() ? router.back() : router.replace('/explore'))} />
    <AppText style={catalogStyles.headerTitle}>{title}</AppText>
    <View style={catalogStyles.headerEnd}>{action}</View>
  </View>;
}

export function HeroMedia({ source, height = 220, label, children }: { source: ImageSourcePropType; height?: number; label: string; children?: React.ReactNode }) {
  return <View style={[catalogStyles.hero, { height }]}>
    <Image source={source} style={StyleSheet.absoluteFill} resizeMode="cover" accessibilityLabel={label} />
    <View style={catalogStyles.heroShade} />
    {children}
  </View>;
}

export function SourceBadge({ source, label }: { source: 'api' | 'mock'; label?: string }) {
  return <View style={[catalogStyles.sourceBadge, source === 'mock' && catalogStyles.mockBadge]}>
    <AppText style={[catalogStyles.sourceText, source === 'mock' && catalogStyles.mockText]}>{label ?? (source === 'api' ? 'API' : 'sample')}</AppText>
  </View>;
}

export function StatusBadge({ label, tone = 'neutral' }: { label: string; tone?: 'neutral' | 'success' | 'warning' | 'danger' }) {
  return <View style={[catalogStyles.status, tone === 'success' && catalogStyles.success, tone === 'warning' && catalogStyles.warning, tone === 'danger' && catalogStyles.danger]}>
    <AppText style={[catalogStyles.statusText, tone === 'success' && catalogStyles.successText, tone === 'warning' && catalogStyles.warningText, tone === 'danger' && catalogStyles.dangerText]}>{label}</AppText>
  </View>;
}

export function InfoRow({ icon, label, value }: { icon: LucideIcon; label?: string; value: string }) {
  return <View style={catalogStyles.infoRow}>
    <Icon icon={icon} size={16} color={theme.entry.forest} />
    <View style={catalogStyles.infoCopy}>
      {label && <AppText style={catalogStyles.infoLabel}>{label}</AppText>}
      <AppText style={catalogStyles.infoValue}>{value}</AppText>
    </View>
  </View>;
}

export function PriceRow({ label, amount, currency }: { label: string; amount: number; currency: string }) {
  const { language } = usePreferences();
  return <View style={catalogStyles.priceRow}>
    <AppText style={catalogStyles.priceLabel}>{label}</AppText>
    <AppText style={catalogStyles.priceValue}>{formatMoney(amount, currency, language)}</AppText>
  </View>;
}

export function StickyActionBar({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[catalogStyles.sticky, style]}>{children}</View>;
}

export function ActionCard({ title, copy, buttonTitle, onPress, disabled = false }: { title: string; copy?: string; buttonTitle: string; onPress: () => void; disabled?: boolean }) {
  return <View style={catalogStyles.actionCard}>
    <View style={catalogStyles.actionCopy}>
      <AppText style={catalogStyles.actionTitle}>{title}</AppText>
      {copy && <AppText style={catalogStyles.actionText}>{copy}</AppText>}
    </View>
    <Button title={buttonTitle} onPress={onPress} disabled={disabled} style={catalogStyles.actionButton} textStyle={catalogStyles.actionButtonText} />
  </View>;
}

export function SelectableRow({ selected, title, subtitle, trailing, onPress, disabled = false }: {
  selected: boolean; title: string; subtitle?: string; trailing?: string; onPress: () => void; disabled?: boolean;
}) {
  return <Pressable accessibilityRole="button" accessibilityState={{ selected, disabled }} disabled={disabled} onPress={onPress}
    style={({ pressed }) => [catalogStyles.selectable, selected && catalogStyles.selectableActive, disabled && catalogStyles.disabled, pressed && catalogStyles.pressed]}>
    <View style={catalogStyles.selectCopy}>
      <AppText style={catalogStyles.selectTitle}>{title}</AppText>
      {subtitle && <AppText style={catalogStyles.selectSubtitle}>{subtitle}</AppText>}
    </View>
    {trailing && <AppText style={catalogStyles.selectTrailing}>{trailing}</AppText>}
  </Pressable>;
}

export function formatMoney(amount: number, currency: string, language: 'en' | 'vi' = 'en') {
  return new Intl.NumberFormat(language === 'vi' ? 'vi-VN' : 'en-US', { style: 'currency', currency, maximumFractionDigits: currency === 'VND' ? 0 : 2 }).format(amount);
}

export function formatDateTime(value: string) {
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date(value));
}

export function formatDateRange(start: string, end: string) {
  return `${formatDateTime(start)} - ${new Intl.DateTimeFormat('en-US', { timeStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date(end))}`;
}

export const catalogStyles = StyleSheet.create({
  header: { minHeight: 56, paddingHorizontal: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, backgroundColor: theme.entry.background, borderBottomWidth: 1, borderBottomColor: theme.entry.border },
  headerTitle: { flex: 1, fontFamily: 'SourceSerif4_600SemiBold', fontSize: 16, lineHeight: 24, color: theme.entry.ink },
  headerEnd: { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  hero: { overflow: 'hidden', backgroundColor: theme.entry.input },
  heroShade: { ...StyleSheet.absoluteFill, backgroundColor: '#00000035' },
  sourceBadge: { alignSelf: 'flex-start', borderRadius: 999, backgroundColor: '#d8f3e2', paddingHorizontal: 8, paddingVertical: 3 },
  mockBadge: { backgroundColor: '#fff0cf' },
  sourceText: { color: theme.entry.forest, fontFamily: theme.entry.bold, fontSize: 10, lineHeight: 14 },
  mockText: { color: '#715015' },
  status: { borderRadius: 999, backgroundColor: theme.entry.surface, paddingHorizontal: 9, paddingVertical: 4 },
  success: { backgroundColor: '#d8f3e2' },
  warning: { backgroundColor: '#fff0cf' },
  danger: { backgroundColor: '#ffdad8' },
  statusText: { color: theme.entry.muted, fontFamily: theme.entry.semibold, fontSize: 11, lineHeight: 15 },
  successText: { color: theme.entry.forest },
  warningText: { color: '#715015' },
  dangerText: { color: theme.entry.error },
  infoRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  infoCopy: { flex: 1, gap: 1 },
  infoLabel: { color: theme.entry.muted, fontSize: 11, lineHeight: 15 },
  infoValue: { color: theme.entry.ink, fontFamily: theme.entry.medium, fontSize: 13, lineHeight: 19 },
  priceRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  priceLabel: { color: theme.entry.muted, fontSize: 13, lineHeight: 20 },
  priceValue: { color: theme.entry.deep, fontFamily: theme.entry.bold, fontSize: 15, lineHeight: 22 },
  sticky: { padding: 16, gap: 12, borderTopWidth: 1, borderTopColor: theme.entry.border, backgroundColor: theme.entry.background },
  actionCard: { borderRadius: 12, borderWidth: 1, borderColor: theme.entry.border, backgroundColor: '#fff', padding: 14, flexDirection: 'row', gap: 12, alignItems: 'center' },
  actionCopy: { flex: 1, gap: 2 },
  actionTitle: { color: theme.entry.ink, fontFamily: theme.entry.semibold, fontSize: 14, lineHeight: 20 },
  actionText: { color: theme.entry.muted, fontSize: 12, lineHeight: 18 },
  actionButton: { minHeight: 40, paddingVertical: 8, paddingHorizontal: 14, borderRadius: 12 },
  actionButtonText: { fontFamily: theme.entry.semibold, fontSize: 13, lineHeight: 18 },
  selectable: { borderRadius: 12, borderWidth: 1, borderColor: theme.entry.border, backgroundColor: '#fff', padding: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  selectableActive: { borderColor: theme.entry.forest, backgroundColor: '#f0f2eb' },
  disabled: { opacity: 0.55 },
  pressed: { opacity: 0.78 },
  selectCopy: { flex: 1, gap: 3 },
  selectTitle: { color: theme.entry.ink, fontFamily: theme.entry.semibold, fontSize: 14, lineHeight: 20 },
  selectSubtitle: { color: theme.entry.muted, fontSize: 12, lineHeight: 18 },
  selectTrailing: { color: theme.entry.deep, fontFamily: theme.entry.bold, fontSize: 13, lineHeight: 18 },
});
