import { createContext, useContext, useEffect, useRef, useState, type PropsWithChildren } from 'react';
import { defaultPreferences, preferencesStore, type Preferences, type PreferencesStore } from '../storage/preferences';

const Context = createContext({ ...defaultPreferences, ready: true, saving: false, error: null as string | null, update: async (_patch: Partial<Preferences>) => {} });
export function PreferencesProvider({ children, store = preferencesStore }: PropsWithChildren<{ store?: PreferencesStore }>) {
  const [value, setValue] = useState(defaultPreferences);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const locked = useRef(false);
  useEffect(() => {
    let active = true;
    void store.read().then(data => { if (active) setValue(data); }).catch(() => { if (active) setError('Unable to read saved preferences.'); }).finally(() => { if (active) setReady(true); });
    return () => { active = false; };
  }, [store]);
  async function update(patch: Partial<Preferences>) {
    if (!ready || locked.current) return;
    locked.current = true; setSaving(true); setError(null);
    const next = { ...value, ...patch };
    try { await store.write(next); setValue(next); }
    catch { setError('Unable to save preferences. Please try again.'); }
    finally { locked.current = false; setSaving(false); }
  }
  return <Context.Provider value={{ ...value, ready, saving, error, update }}>{children}</Context.Provider>;
}
export const usePreferences = () => useContext(Context);
export function useTranslation() {
  const { language } = usePreferences();
  return (english: string, vietnamese: string) => language === 'vi' ? vietnamese : english;
}
