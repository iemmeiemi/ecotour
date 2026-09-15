'use server';

import { authedApi, type QrCodeResponse } from '@/lib/ecotour-api';

async function requestCredential(id: string, revoke: boolean): Promise<{ qr?: QrCodeResponse; error?: string }> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return { error: 'Invalid code reference.' };
  try {
    const response = await authedApi(`/api/v1/qr-codes/${id}`, { ...(revoke ? { method: 'PATCH', body: JSON.stringify({ status: 'INACTIVE' }) } : {}), signal: AbortSignal.timeout(15000) });
    if (!response.ok) return { error: response.status === 403 ? 'You do not have permission to access this code.' : 'Unable to refresh the code. Please try again.' };
    const qr: QrCodeResponse = await response.json();
    if (qr.id !== id || qr.source !== 'HOST' || typeof qr.publicToken !== 'string' || !Array.isArray(qr.missions) || !Number.isInteger(qr.scanCount)) return { error: 'The code response could not be verified.' };
    return { qr };
  } catch { return { error: revoke ? 'Revocation could not be confirmed. Refresh the code before trying again.' : 'Connection lost. Code status may be out of date.' }; }
}
export async function refreshCredential(id: string) { return requestCredential(id, false); }
export async function revokeCredential(id: string) { return requestCredential(id, true); }
