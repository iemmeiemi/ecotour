import { Platform } from 'react-native';
// Brand palette mirrored from web/app/globals.css; no DOM/CSS dependency.
export const theme = {
  icon: { size: 24, compactSize: 20, strokeWidth: 2, color: '#414844' },
  entry: {
    background: '#f9faf6', paper: '#fdfcf8', surface: '#f3f4f1', input: '#eeeeeb',
    forest: '#1b4332', deep: '#012d1d', ink: '#252624', text: '#414844', muted: '#717973',
    border: '#e2e3e0', mint: '#c1ecd4', errorBackground: '#ffdad8', error: '#a7373b',
    regular: 'Inter_400Regular', medium: 'Inter_500Medium', semibold: 'Inter_600SemiBold', bold: 'Inter_700Bold',
  },
  color: { background: '#f4efe6', surface: '#fcf9f8', forest: '#2d4b37', deep: '#163422', accent: '#c87d56', ink: '#1a1a1a', muted: '#625f59', border: '#e9dfd3', error: '#a12d26', white: '#ffffff' },
  space: { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 },
  radius: { sm: 10, md: 16 },
  font: { body: 16, small: 14, title: 28, heading: 20, serif: Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' }) },
};
