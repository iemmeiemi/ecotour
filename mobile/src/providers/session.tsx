import { createContext, useContext, useEffect, useState, useSyncExternalStore, type PropsWithChildren } from 'react';
import { AppState } from 'react-native';
import { getApiUrl } from '../config/env';
import { ApiClient } from '../services/api/client';
import { createEcoTourApi, type EcoTourApi } from '../services/api/ecotour';
import { credentials } from '../storage/credentials';
import { createQueryClient, QueryProvider } from './query';
import { SessionManager } from './session-manager';
import { createTravelerData } from '../config/traveler-data';
import type { TravelerRepository } from '../features/traveler/model';
import { PreferencesProvider } from './preferences';

function createRuntime() {
  const queryClient = createQueryClient();
  let session: SessionManager;
  const api = createEcoTourApi(new ApiClient({ baseUrl: getApiUrl, onUnauthorized: token => session.expire(token) }));
  session = new SessionManager(api, credentials, queryClient);
  return { api, session, queryClient, traveler: createTravelerData(api) };
}
const Context = createContext<{ session: SessionManager; api: EcoTourApi; traveler: TravelerRepository } | null>(null);
export function AppProviders({ children }: PropsWithChildren) {
  const [runtime] = useState(createRuntime);
  useEffect(() => {
    void runtime.session.restore();
    const subscription = AppState.addEventListener('change', state => {
      if (state !== 'active') return;
      if (runtime.session.getSnapshot().status === 'authenticated') void runtime.session.revalidate();
      else if (runtime.session.getSnapshot().status === 'unverified') void runtime.session.restore();
    });
    return () => subscription.remove();
  }, [runtime]);
  return <QueryProvider client={runtime.queryClient}><Context.Provider value={runtime}><PreferencesProvider>{children}</PreferencesProvider></Context.Provider></QueryProvider>;
}
export function useRuntime() {
  const value = useContext(Context);
  if (!value) throw new Error('AppProviders is required');
  return value;
}
export function useSession() {
  const { session } = useRuntime();
  const state = useSyncExternalStore(session.subscribe, session.getSnapshot, session.getSnapshot);
  return { ...state, session };
}
