import * as SecureStore from 'expo-secure-store';
import { randomUUID } from 'expo-crypto';
import type { BookingDto, ExperienceDto, OccurrenceDto } from '../../services/api/dto';
import { decodeBooking } from '../../services/api/dto';
import { discoveryContentMode } from '../../config/discovery-content';
import { validBookingSelection } from '../catalog/schedule-model';

export const sampleExperienceId = 'sample-coffee-experience';
export const sampleSourceExperienceId = 'e5555555-5555-4555-8555-555555555555';
export const sampleHostBookingId = 'sample-host-024';
export const sampleBookingEnabled = () => discoveryContentMode === 'mock';
export type BookingContact = { name: string; email: string; phone: string; note: string };
export type SampleBookingRecord = { booking: BookingDto; contact: BookingContact };
export interface BookingPreviewAdapter {
  experience(id: string, signal?: AbortSignal): Promise<ExperienceDto>;
  occurrences(id: string, signal?: AbortSignal): Promise<OccurrenceDto[]>;
  occurrence(id: string, signal?: AbortSignal): Promise<OccurrenceDto>;
  create(occurrenceId: string, quantity: number, contact: BookingContact): Promise<BookingDto>;
  booking(id: string): Promise<SampleBookingRecord>;
}
export const sampleContact: BookingContact = { name: 'Demo Guest', email: 'guest@example.test', phone: '+84000000000', note: '' };
const date = '2026-09-16T00:00:00Z';
export const sampleExperience: ExperienceDto = { id: sampleExperienceId, missionId: 'sample-coffee-mission', hostId: 'sample-host-lan', title: 'Coffee Harvesting with Ms. Lan', description: 'A sample farm experience for trying the booking flow.', price: 350000, currency: 'VND', defaultSlotCapacity: 6, status: 'PUBLISHED', createdAt: date, updatedAt: date };
const schedules: OccurrenceDto[] = [22, 23].map(day => ({ id: `sample-coffee-sep-${day}`, experienceId: sampleExperienceId, availabilityRuleId: null, startsAt: `2026-09-${day}T01:00:00Z`, endsAt: `2026-09-${day}T03:00:00Z`, capacity: 6, status: 'AVAILABLE', createdAt: date, updatedAt: date }));
function assertEnabled() { if (!sampleBookingEnabled()) throw new Error('Sample bookings are unavailable.'); }
export function validateContact(contact: BookingContact) {
  const errors: Partial<Record<keyof BookingContact, string>> = {};
  if (contact.name.trim().length < 2 || contact.name.trim().length > 100) errors.name = 'Enter a name between 2 and 100 characters.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email.trim()) || contact.email.length > 254) errors.email = 'Enter a valid email address.';
  if (!/^\+?[\d\s().-]+$/.test(contact.phone) || !/^\d{8,15}$/.test(contact.phone.replace(/\D/g, ''))) errors.phone = 'Enter a phone number with 8 to 15 digits.';
  if (contact.note.length > 500) errors.note = 'Keep the note within 500 characters.';
  return errors;
}
export const sampleBookingAdapter: BookingPreviewAdapter = {
  async experience(id) { assertEnabled(); if (id !== sampleExperienceId) throw new Error('Sample experience not found.'); return { ...sampleExperience }; },
  async occurrences(id) { assertEnabled(); return id === sampleExperienceId ? schedules.map(item => ({ ...item })) : []; },
  async occurrence(id) { assertEnabled(); const value = schedules.find(item => item.id === id); if (!value) throw new Error('Sample schedule not found.'); return { ...value }; },
  async create(occurrenceId, quantity, contact) {
    assertEnabled();
    if (Object.keys(validateContact(contact)).length) throw new Error('Check your contact information.');
    const occurrence = await this.occurrence(occurrenceId);
    if (!validBookingSelection(sampleExperience, occurrence, quantity)) throw new Error('This sample schedule is no longer available.');
    const now = new Date().toISOString();
    const booking: BookingDto = { id: `sample-booking-${randomUUID()}`, userId: 'sample-guest', occurrenceId, quantity, unitPrice: sampleExperience.price, discountAmount: 0, voucherCode: null, totalAmount: sampleExperience.price * quantity, currency: 'VND', status: 'CONFIRMED', bookedAt: now, createdAt: now, updatedAt: now };
    await SecureStore.setItemAsync(`ecotour.${booking.id}`, JSON.stringify({ booking, contact: { name: contact.name.trim(), email: contact.email.trim(), phone: contact.phone.trim(), note: contact.note.trim() } }));
    const raw = await SecureStore.getItemAsync('ecotour.sample-bookings.index');
    const ids: string[] = raw ? JSON.parse(raw) : [];
    await SecureStore.setItemAsync('ecotour.sample-bookings.index', JSON.stringify([...new Set([booking.id, ...ids])].slice(0, 20)));
    return booking;
  },
  async booking(id) {
    assertEnabled();
    if (!/^sample-booking-[a-z0-9-]+$/.test(id)) throw new Error('Sample booking not found.');
    const raw = await SecureStore.getItemAsync(`ecotour.${id}`);
    if (!raw) throw new Error('Sample booking not found on this device.');
    const value = JSON.parse(raw) as Partial<SampleBookingRecord>;
    const booking = decodeBooking(value.booking);
    if (booking.id !== id || booking.userId !== 'sample-guest' || !value.contact || ['name', 'email', 'phone', 'note'].some(key => typeof value.contact?.[key as keyof BookingContact] !== 'string')) throw new Error('Unable to read sample booking.');
    return { booking, contact: value.contact };
  },
};
export async function listSampleBookings() {
  assertEnabled();
  const raw = await SecureStore.getItemAsync('ecotour.sample-bookings.index');
  const ids: string[] = raw ? JSON.parse(raw) : [];
  return Promise.all(ids.map(id => sampleBookingAdapter.booking(id)));
}
