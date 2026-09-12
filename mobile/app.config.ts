import type { ExpoConfig } from 'expo/config';

// Local identifiers only: confirm ownership before configuring signing/OAuth.
const development = process.env.APP_VARIANT !== 'production';
const config: ExpoConfig = {
  name: 'EcoTour Alpha',
  slug: 'ecotour-alpha',
  scheme: 'ecotour-alpha',
  version: '0.1.0',
  platforms: ['android', 'ios'],
  userInterfaceStyle: 'light',
  ios: {
    bundleIdentifier: 'com.ecotour.alpha.dev',
    supportsTablet: true,
    infoPlist: development ? {
      NSAppTransportSecurity: { NSAllowsLocalNetworking: true, NSAllowsArbitraryLoads: true },
      NSLocalNetworkUsageDescription: 'Kết nối máy chủ EcoTour trong mạng nội bộ khi phát triển.',
    } : {},
  },
  android: {
    package: 'com.ecotour.alpha.dev',
    predictiveBackGestureEnabled: true,
    blockedPermissions: ['android.permission.RECORD_AUDIO'],
  },
  plugins: [
    'expo-router',
    'expo-font',
    'expo-secure-store',
    ['expo-camera', { cameraPermission: 'Cho phép EcoTour quét mã QR để xác minh hoạt động.', recordAudioAndroid: false }],
    ['expo-build-properties', { android: { usesCleartextTraffic: development } }],
  ],
};
export default config;
