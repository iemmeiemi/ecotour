import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { View } from 'react-native';
import { AppProviders, useSession } from '../providers/session';
import { Button, Feedback, Loading, Screen, styles } from '../components/ui';
import { theme } from '../theme/tokens';

export const unstable_settings = { initialRouteName: 'index' };
function Navigation() {
  const { status, session, message, storageError } = useSession();
  if (status === 'restoring') return <SafeAreaView edges={['top']} style={styles.flex}><Screen><Loading message="Đang kiểm tra phiên đăng nhập…" /></Screen></SafeAreaView>;
  return <View style={styles.flex}>
    {(message || status === 'unverified') && <SafeAreaView edges={['top', 'left', 'right']} style={{ paddingHorizontal: theme.space.md }}>
      <Feedback title={status === 'unverified' ? 'Chưa xác minh được phiên' : 'Thông báo tài khoản'} message={message} retry={status === 'unverified' ? () => { void session.restore(); } : undefined} />
      {(status === 'unverified' || storageError) && <Button title={storageError ? 'Thử xóa token lại' : 'Đăng xuất phiên đã lưu'} secondary onPress={() => { void session.logout(); }} />}
    </SafeAreaView>}
    <Stack screenOptions={{ headerStyle: { backgroundColor: theme.color.background }, headerTintColor: theme.color.forest, contentStyle: { backgroundColor: theme.color.background }, headerBackButtonDisplayMode: 'minimal' }}>
      <Stack.Screen name="index" options={{ title: 'ECOTOUR ALPHA' }} />
      <Stack.Screen name="missions/[id]" options={{ title: 'Mission' }} />
      <Stack.Protected guard={status !== 'authenticated'}><Stack.Screen name="login" options={{ title: 'Đăng nhập' }} /></Stack.Protected>
      <Stack.Protected guard={status === 'authenticated'}>
        <Stack.Screen name="account" options={{ title: 'Tài khoản' }} />
        <Stack.Screen name="scan" options={{ title: 'Xác minh QR' }} />
      </Stack.Protected>
      <Stack.Screen name="+not-found" options={{ title: 'Không tìm thấy' }} />
    </Stack>
  </View>;
}
export default function RootLayout() {
  return <SafeAreaProvider><AppProviders><StatusBar style="dark" /><Navigation /></AppProviders></SafeAreaProvider>;
}
