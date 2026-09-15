import * as SecureStore from 'expo-secure-store';
import { sampleBookingEnabled, sampleContact, sampleHostBookingId } from './sample-booking-adapter';

export type Credential = { token: string; accepted: number; allowance: number; issuedAt: string; validUntil: string; status: 'ACTIVE' | 'REVOKED' | 'EXPIRED' };
export type HostBooking = { id: string; reference: string; title: string; mission: string; startsAt: string; endsAt: string; quantity: number; contact: { name: string; phone: string }; credential: Credential; source: 'sample' };
export interface CredentialAdapter { get(bookingId: string): Promise<HostBooking | null>; revoke(bookingId: string): Promise<HostBooking> }
const storageKey = 'ecotour.sample-host-024.revoked';
// These records never identify a backend booking or contain a usable QR token.
const record: HostBooking = { id: sampleHostBookingId, reference: 'HT024', title: 'Coffee Harvest with Ms. Lan', mission: 'Discover the Coffee Harvest', startsAt: '2026-09-22T01:00:00Z', endsAt: '2026-09-22T03:00:00Z', quantity: 5, contact: { name: sampleContact.name, phone: sampleContact.phone }, source: 'sample',
  credential: { token: 'SAMPLE-NOT-VALID-024', accepted: 2, allowance: 5, issuedAt: '2026-09-22T01:05:00Z', validUntil: '2026-09-22T03:30:00Z', status: 'ACTIVE' } };
export function credentialState(value: Credential, now = Date.now()) {
  if (!Number.isInteger(value.allowance) || value.allowance < 1 || !Number.isInteger(value.accepted) || value.accepted < 0 || value.accepted > value.allowance || !Number.isFinite(Date.parse(value.validUntil))) throw new Error('Invalid credential allowance.');
  const remaining = value.allowance - value.accepted;
  const status = value.status === 'REVOKED' ? 'REVOKED' : value.status === 'EXPIRED' || Date.parse(value.validUntil) <= now ? 'EXPIRED' : remaining === 0 ? 'EXHAUSTED' : 'ACTIVE';
  return { remaining, status, canShow: status === 'ACTIVE' };
}
export const credentialAdapter: CredentialAdapter = {
  async get(id) {
    if (!sampleBookingEnabled() || id !== sampleHostBookingId) return null;
    const revoked = await SecureStore.getItemAsync(storageKey);
    return { ...record, contact: { ...record.contact }, credential: { ...record.credential, status: revoked === 'true' ? 'REVOKED' : record.credential.status } };
  },
  async revoke(id) {
    const current = await this.get(id);
    if (!current) throw new Error('Credential management is not available.');
    await SecureStore.setItemAsync(storageKey, 'true');
    return { ...current, credential: { ...current.credential, status: 'REVOKED' } };
  },
};
