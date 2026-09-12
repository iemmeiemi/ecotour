import { useEffect, type PropsWithChildren } from 'react';
import { AppState } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { focusManager, onlineManager, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ApiError } from '../services/api/errors';

export function createQueryClient() {
  return new QueryClient({ defaultOptions: {
    queries: {
      staleTime: 60000,
      gcTime: 5 * 60000,
      retry: (count, error) => count < 1 && error instanceof ApiError && ['network', 'timeout', 'server'].includes(error.kind),
    },
    // Mutations never wait offline or automatically replay when connectivity returns.
    mutations: { retry: false, networkMode: 'always' },
  } });
}
export function QueryProvider({ client, children }: PropsWithChildren<{ client: QueryClient }>) {
  useEffect(() => {
    onlineManager.setEventListener(setOnline => NetInfo.addEventListener(state => {
      setOnline(state.isConnected !== false && state.isInternetReachable !== false);
    }));
    focusManager.setFocused(AppState.currentState === 'active');
    const subscription = AppState.addEventListener('change', state => focusManager.setFocused(state === 'active'));
    return () => { subscription.remove(); onlineManager.setEventListener(() => () => undefined); };
  }, []);
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
