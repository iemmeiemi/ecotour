import { useNetInfo } from '@react-native-community/netinfo';
import { AppText } from './index';
export function ConnectivityNotice() {
  const state = useNetInfo();
  return state.isConnected === false || state.isInternetReachable === false
    ? <AppText accessibilityLiveRegion="polite">Đang ngoại tuyến. Dữ liệu đã tải có thể chưa cập nhật.</AppText> : null;
}
export function DataFreshness({ updatedAt, fetching, stale }: { updatedAt: number; fetching: boolean; stale: boolean }) {
  if (!updatedAt) return null;
  return <AppText variant="muted">{fetching ? 'Đang cập nhật; đang hiển thị bản lưu trong phiên.' : stale ? 'Bản lưu trong phiên; cần cập nhật.' : 'Dữ liệu API đã tải.'} Lần tải thành công: {new Date(updatedAt).toLocaleString('vi-VN')}.</AppText>;
}
