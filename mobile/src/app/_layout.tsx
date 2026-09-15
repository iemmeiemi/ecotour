import { useEffect, useRef } from 'react';
import { Stack, router, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { BackHandler, Platform, ToastAndroid, View } from 'react-native';
import { AppProviders, useSession } from '../providers/session';
import { Button, Feedback, Loading, Screen, styles } from '../components/ui';
import { theme } from '../theme/tokens';
import { routes } from '../navigation/backstack';
import { useFonts, Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
import { SourceSerif4_500Medium, SourceSerif4_600SemiBold, SourceSerif4_700Bold } from '@expo-google-fonts/source-serif-4';

export const unstable_settings = { initialRouteName: 'index' };
const mainRoutes = new Set<string>([routes.journal, routes.explore, routes.profile]);
const exitIntervalMs = 1800;

function fallbackRoute(pathname: string, authenticated: boolean) {
  if (/^\/missions\/[^/]+\/experiences$/.test(pathname)) return pathname.slice(0, -'/experiences'.length);
  if (pathname === '/discover') return routes.explore;
  if (pathname.startsWith('/missions/')) return routes.explore;
  if (pathname.startsWith('/collections/')) return routes.explore;
  if (pathname.startsWith('/communities/')) return routes.explore;
  if (pathname.startsWith('/experiences/')) return routes.explore;
  if (pathname.startsWith('/spots/')) return routes.explore;
  if (pathname.startsWith('/buddies/')) return routes.explore;
  if (pathname.startsWith('/checkout/')) return routes.explore;
  if (pathname.startsWith('/bookings/')) return authenticated ? '/bookings' : routes.login;
  if (pathname.startsWith('/host/bookings/')) return '/bookings';
  if (pathname === routes.scan) return authenticated ? routes.profile : routes.journal;
  if (pathname === routes.onboarding) return routes.profile;
  return routes.journal;
}

function useAndroidBackStack(authenticated: boolean) {
  const pathname = usePathname();
  const lastMainBack = useRef(0);
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (mainRoutes.has(pathname)) {
        const now = Date.now();
        if (now - lastMainBack.current < exitIntervalMs) {
          BackHandler.exitApp();
          return true;
        }
        lastMainBack.current = now;
        ToastAndroid.show('Nhấn Back lần nữa để thoát EcoTour', ToastAndroid.SHORT);
        return true;
      }
      lastMainBack.current = 0;
      if (router.canGoBack()) router.back();
      else router.replace(fallbackRoute(pathname, authenticated));
      return true;
    });
    return () => subscription.remove();
  }, [authenticated, pathname]);
}

function Navigation() {
  const { status, session, message, storageError } = useSession();
  useAndroidBackStack(status === 'authenticated');
  if (status === 'restoring') return <SafeAreaView edges={['top']} style={styles.flex}><Screen><Loading message="Đang kiểm tra phiên đăng nhập…" /></Screen></SafeAreaView>;
  return <View style={styles.flex}>
    {(message || status === 'unverified') && <SafeAreaView edges={['top', 'left', 'right']} style={{ paddingHorizontal: theme.space.md }}>
      <Feedback title={status === 'unverified' ? 'Chưa xác minh được phiên' : 'Thông báo tài khoản'} message={message} retry={status === 'unverified' ? () => { void session.restore(); } : undefined} />
      {(status === 'unverified' || storageError) && <Button title={storageError ? 'Thử xóa token lại' : 'Đăng xuất phiên đã lưu'} secondary onPress={() => { void session.logout(); }} />}
    </SafeAreaView>}
    <Stack screenOptions={{ headerStyle: { backgroundColor: theme.color.background }, headerTintColor: theme.color.forest, contentStyle: { backgroundColor: theme.color.background }, headerBackButtonDisplayMode: 'minimal' }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="explore" options={{ headerShown: false }} />
      <Stack.Screen name="discover" options={{ headerShown: false }} />
      <Stack.Screen name="communities/[id]" options={{ headerShown: false }} />
      <Stack.Screen name="collections/[id]" options={{ headerShown: false }} />
      <Stack.Screen name="missions/[id]" options={{ headerShown: false }} />
      <Stack.Screen name="missions/[id]/experiences" options={{ headerShown: false }} />
      <Stack.Screen name="experiences/[id]" options={{ headerShown: false }} />
      <Stack.Screen name="spots/[id]" options={{ headerShown: false }} />
      <Stack.Screen name="buddies/[id]" options={{ headerShown: false }} />
      <Stack.Screen name="checkout/[experienceId]" options={{ headerShown: false }} />
      <Stack.Screen name="checkout/confirmation" options={{ headerShown: false }} />
      <Stack.Screen name="bookings/index" options={{ headerShown: false }} />
      <Stack.Screen name="bookings/[id]" options={{ headerShown: false }} />
      <Stack.Screen name="host/bookings/[id]" options={{ headerShown: false }} />
      <Stack.Screen name="host/index" options={{ headerShown: false }} />
      <Stack.Screen name="host/experiences/[id]" options={{ headerShown: false }} />
      <Stack.Screen name="host/qr" options={{ headerShown: false }} />
      <Stack.Screen name="host/qr/[id]" options={{ headerShown: false }} />
      <Stack.Screen name="onboarding" options={{ headerShown: false }} />
      <Stack.Protected guard={status !== 'authenticated'}>
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="register" options={{ headerShown: false }} />
      </Stack.Protected>
      <Stack.Protected guard={status === 'authenticated'}>
        <Stack.Screen name="verification/[id]" options={{ headerShown: false }} />
        <Stack.Screen name="participations/[id]/completed" options={{ headerShown: false }} />
        <Stack.Screen name="account" options={{ headerShown: false }} />
        <Stack.Screen name="scan" options={{ title: 'Xác minh QR' }} />
      </Stack.Protected>
      <Stack.Screen name="+not-found" options={{ title: 'Không tìm thấy' }} />
    </Stack>
  </View>;
}
export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, SourceSerif4_500Medium, SourceSerif4_600SemiBold, SourceSerif4_700Bold });
  if (!fontsLoaded && !fontError) return <SafeAreaProvider><Screen><Loading /></Screen></SafeAreaProvider>;
  return <SafeAreaProvider><AppProviders><StatusBar style="dark" /><Navigation /></AppProviders></SafeAreaProvider>;
}
