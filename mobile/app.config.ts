import type { ExpoConfig } from 'expo/config';
import { withAppBuildGradle, type ConfigPlugin } from 'expo/config-plugins';

const withWindowsCxxStagingEnv: ConfigPlugin = (expoConfig) =>
  withAppBuildGradle(expoConfig, (config) => {
    config.modResults.contents = config.modResults.contents.replace(
      'buildStagingDirectory file("$buildDir/mobile-cxx")',
      'buildStagingDirectory file(System.getenv("ECOTOUR_ANDROID_CXX_DIR") ?: "$buildDir/mobile-cxx")',
    );
    return config;
  });

// Android development package is registered in the existing Google Cloud project.
// Android Google Sign-In uses autolinking; the non-Firebase config plugin is iOS-only.
// Enable that plugin when an iOS OAuth client and its URL scheme are configured.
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
export default withWindowsCxxStagingEnv(config);
