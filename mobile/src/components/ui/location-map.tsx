import { useState } from 'react';
import { Linking, Platform, StyleSheet, UIManager, View } from 'react-native';
import type { WebViewProps } from 'react-native-webview';
import type { ComponentType } from 'react';
import MapPin from 'lucide-react-native/icons/map-pin';
import { AppText, Button, Loading } from '.';
import { Icon } from './icon';
import { usePreferences, useTranslation } from '../../providers/preferences';
import { theme } from '../../theme/tokens';
import { mapEmbedUrl, mapHtml, mapSearchUrl } from './map-model';
import { referenceMapFor } from '../../config/map-locations';

// This optional share URL belongs only to the Hướng Phùng sample area, never other records.
const sampleArea = 'Huong Phung, Quang Tri, Vietnam';
export function LocationMap({ query, label, sample = false }: { query?: string; label: string; sample?: boolean }) {
  const { language } = usePreferences();
  const t = useTranslation();
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [linkError, setLinkError] = useState(false);
  const reference = referenceMapFor(query, sample);
  const mapQuery = reference?.query ?? query;
  const sharedUrl = reference?.embedUrl ?? (query === sampleArea ? process.env.EXPO_PUBLIC_HUONG_PHUNG_MAP_EMBED_URL : undefined);
  const url = mapQuery ? mapEmbedUrl(mapQuery, language, process.env.EXPO_PUBLIC_GOOGLE_MAPS_EMBED_KEY, sharedUrl) : null;
  const supported = Platform.OS !== 'web' && !!UIManager.getViewManagerConfig('RNCWebView');
  // Keep the current development client usable until its native WebView module is rebuilt.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const WebView: ComponentType<WebViewProps> | null = supported && url ? require('react-native-webview').WebView : null;
  const openMap = async () => {
    if (!mapQuery) return;
    setLinkError(false);
    try { await Linking.openURL(mapSearchUrl(mapQuery)); } catch { setLinkError(true); }
  };
  return <View style={styles.section}>
    <AppText style={styles.label}>{label}</AppText>
    {reference && <AppText style={styles.copy}>{t('Reference venue', 'Địa điểm tham khảo')}: {reference.label}</AppText>}
    {sample && <AppText style={styles.sample}>{t('Sample area, not a confirmed meeting point.', 'Khu vực minh họa, không phải điểm hẹn đã xác nhận.')}</AppText>}
    <View style={styles.map} accessibilityLabel={t('Location map', 'Bản đồ vị trí')}>
      {WebView && url && !error ? <WebView key={`${url}-${attempt}`} source={{ html: mapHtml(url), baseUrl: process.env.EXPO_PUBLIC_MAPS_EMBED_ORIGIN }}
        originWhitelist={['https://*', 'about:blank']} javaScriptEnabled domStorageEnabled geolocationEnabled={false} mixedContentMode="never"
        onError={() => setError(true)} onHttpError={() => setError(true)} onContentProcessDidTerminate={() => setError(true)}
        startInLoadingState renderLoading={() => <Loading message={t('Loading map...', 'Đang tải bản đồ...')} />} style={styles.webview} />
        : <View style={styles.placeholder}><Icon icon={MapPin} size={28} /><AppText style={styles.copy}>{!query ? t('Location not provided.', 'Chưa có thông tin vị trí.') : t('Embedded map unavailable.', 'Bản đồ nhúng chưa khả dụng.')}</AppText>
          {error && <Button title={t('Retry map', 'Tải lại bản đồ')} secondary onPress={() => { setError(false); setAttempt(value => value + 1); }} />}
        </View>}
    </View>
    {query && <Button title={t('Open in Google Maps', 'Mở trong Google Maps')} size="compact" secondary onPress={() => { void openMap(); }} />}
    {linkError && <AppText accessibilityRole="alert" style={styles.copy}>{t('Unable to open Google Maps. Please try again.', 'Không mở được Google Maps. Vui lòng thử lại.')}</AppText>}
  </View>;
}
const styles = StyleSheet.create({
  section: { gap: 10 }, label: { fontFamily: theme.entry.semibold, fontSize: 12, lineHeight: 18, color: theme.entry.deep },
  map: { height: 220, width: '100%', borderRadius: 8, overflow: 'hidden', backgroundColor: theme.entry.surface }, webview: { flex: 1, backgroundColor: theme.entry.surface },
  placeholder: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16, gap: 8 }, copy: { fontSize: 12, lineHeight: 18, color: theme.entry.text },
  sample: { fontSize: 11, lineHeight: 16, color: '#715015' },
});
