import { Platform } from 'react-native';
// Brand palette mirrored from web/app/globals.css; no DOM/CSS dependency.
export const theme = {
  color: { background: '#f4efe6', surface: '#fcf9f8', forest: '#2d4b37', deep: '#163422', accent: '#c87d56', ink: '#1a1a1a', muted: '#625f59', border: '#e9dfd3', error: '#a12d26', white: '#ffffff' },
  space: { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 },
  radius: { sm: 10, md: 16 },
  font: { body: 16, small: 14, title: 28, heading: 20, serif: Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' }) },
};
