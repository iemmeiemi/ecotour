import test from 'node:test';
import assert from 'node:assert/strict';
import { decodeWorkspace, serviceDay, serviceTime, slotGuests, upcomingBookings } from '../lib/host-workspace-model.ts';
import { authReturnTo } from '../lib/auth-return-to.ts';

const experience = { id: 'e1', missionId: 'm1', hostId: 'h1', title: 'Coffee', description: null, price: 250000, currency: 'VND', status: 'PUBLISHED' };
const slot = { id: 'o1', experienceId: 'e1', startsAt: '2026-09-22T01:00:00Z', endsAt: '2026-09-22T03:00:00Z', capacity: 6, status: 'AVAILABLE' };
const booking = { booking: { id: 'b1', userId: 'u1', occurrenceId: 'o1', quantity: 2, totalAmount: 500000, currency: 'VND', status: 'CONFIRMED', bookedAt: '2026-09-16T01:00:00Z' }, travelerName: 'Test', missionCompleted: false };
function fixture() { return structuredClone({ experiences: [experience], occurrences: [slot], bookings: [booking] }); }
test('maps real booking completion independently of Mission completion', () => {
  const data = fixture(); data.bookings[0].booking.status = 'COMPLETED';
  const result = decodeWorkspace(data);
  assert.equal(result.bookings[0].missionCompleted, false);
  assert.equal(result.bookings[0].booking.status, 'COMPLETED');
});
test('rejects missing relationships and malformed numeric or status values', () => {
  assert.throws(() => decodeWorkspace({ ...fixture(), experiences: [] }));
  for (const status of ['PAID', null]) { const data = fixture(); data.bookings[0].booking.status = status; assert.throws(() => decodeWorkspace(data)); }
  const data = fixture(); data.bookings[0].booking.totalAmount = '500000'; assert.throws(() => decodeWorkspace(data));
});
test('capacity counts confirmed guest quantity, not bookings or cancelled guests', () => {
  const data = fixture(); data.bookings.push({ ...booking, booking: { ...booking.booking, id: 'b2', status: 'CANCELLED', quantity: 5 } });
  assert.equal(slotGuests(decodeWorkspace(data), 'o1'), 2);
});
test('upcoming excludes past and cancelled sessions and cancelled bookings', () => {
  const data = fixture(); assert.equal(upcomingBookings(decodeWorkspace(data), Date.parse('2026-09-16T00:00:00Z')).length, 1);
  assert.equal(upcomingBookings(decodeWorkspace(data), Date.parse('2026-09-23T00:00:00Z')).length, 0);
  data.occurrences[0].status = 'CANCELLED'; assert.equal(upcomingBookings(decodeWorkspace(data), 0).length, 0);
});
test('schedule formatting uses Vietnam timezone across midnight', () => {
  assert.equal(serviceDay('2026-09-21T18:00:00Z'), '2026-09-22');
  assert.equal(serviceTime('2026-09-22T01:00:00Z'), '08:00');
});

test('login preserves local Host destination and rejects external redirects', () => {
  assert.equal(authReturnTo('/host/qr?experienceId=e1'), '/host/qr?experienceId=e1');
  for (const value of ['https://evil.example', '//evil.example', '/\\evil.example', undefined]) assert.equal(authReturnTo(value), '/me');
});
