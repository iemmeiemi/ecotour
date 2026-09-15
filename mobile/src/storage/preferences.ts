import * as SecureStore from 'expo-secure-store';
export type Preferences = { language: 'en' | 'vi'; currency: 'VND' | 'USD' };
export interface PreferencesStore { read(): Promise<Preferences>; write(value: Preferences): Promise<void> }
export const defaultPreferences: Preferences = { language: 'en', currency: 'VND' };
export const preferencesStore: PreferencesStore = {
  async read() {
    const raw = await SecureStore.getItemAsync('ecotour.preferences.v1');
    if (!raw) return defaultPreferences;
    const value = JSON.parse(raw) as Partial<Preferences>;
    if (!value || !['en', 'vi'].includes(value.language ?? '') || !['VND', 'USD'].includes(value.currency ?? '')) throw new Error('Unable to read saved preferences.');
    return value as Preferences;
  },
  async write(value) { await SecureStore.setItemAsync('ecotour.preferences.v1', JSON.stringify(value)); },
};
