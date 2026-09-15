import { cache } from 'react';
import { authedApi } from './ecotour-api';
import { decodeWorkspace } from './host-workspace-model';

export const getHostWorkspace = cache(async () => {
  const sessionResponse = await authedApi('/api/v1/me', { signal: AbortSignal.timeout(15000) });
  if (!sessionResponse.ok) {
    if (sessionResponse.status === 401) throw new Error('Your web session is no longer accepted by EcoTour. Sign out and sign in again.');
    throw new Error(`EcoTour could not verify this web account (HTTP ${sessionResponse.status}).`);
  }
  const account = await sessionResponse.json() as { id?: unknown; email?: unknown; role?: unknown };
  if (account.role !== 'HOST') {
    throw new Error('Your current account does not have Host access. Sign in with a Host account.');
  }
  const response = await authedApi('/api/v1/host/workspace', { signal: AbortSignal.timeout(15000) });
  if (!response.ok) {
    if (response.status === 401) throw new Error('Your web session is no longer accepted by EcoTour. Sign out and sign in again.');
    if (response.status === 403) throw new Error('Your account is recognized as a Host, but EcoTour could not open your workspace. Please retry or contact support.');
    throw new Error(`Unable to load your Host workspace (HTTP ${response.status}).`);
  }
  return decodeWorkspace(await response.json());
});
