import test from 'node:test';
import assert from 'node:assert/strict';
import { hostExperienceOptions, validateHostQr } from '../lib/host-qr-form.ts';

const now = Date.parse('2026-09-16T00:00:00Z');
const values = { experienceId: 'e5555555-5555-4555-8555-555555555555', type: 'LIMITED_USE', scanLimit: '5', expiresAt: '' };
test('limited-use fields are mapped to the existing API contract', () => {
  assert.deepEqual(validateHostQr(values, now), { body: { type: 'LIMITED_USE', scanLimit: 5 } });
});
test('Vietnam expiry does not depend on the server timezone', () => {
  assert.equal(validateHostQr({ ...values, expiresAt: '2026-09-22T10:30' }, now).body.expiresAt, '2026-09-22T03:30:00.000Z');
});
test('permanent codes never send stale expiry or limit fields', () => {
  assert.deepEqual(validateHostQr({ ...values, type: 'PERMANENT', scanLimit: '-1', expiresAt: 'invalid' }, now), { body: { type: 'PERMANENT' } });
});
test('malformed and expired dates are rejected before calling API', () => {
  for (const expiresAt of ['2026-09-15T12:00', '2026-09-16T07:00', '2026-02-30T12:00', '2026-13-01T10:00', '2026-09-22T24:00', 'invalid']) assert.ok(validateHostQr({ ...values, expiresAt }, now).error);
});
test('limits and unexpected code types cannot bypass validation', () => {
  for (const scanLimit of ['', '0', '-1', '1.5', '1e3', '2147483648', 'NaN']) assert.ok(validateHostQr({ ...values, scanLimit }, now).error);
  assert.ok(validateHostQr({ ...values, type: 'UNKNOWN' }, now).error);
  assert.ok(validateHostQr({ ...values, experienceId: '../other' }, now).error);
});
test('the selector only exposes the signed-in hosts experiences', () => {
  assert.deepEqual(hostExperienceOptions([{ id: 'a', title: 'Own', hostId: 'host-a' }, { id: 'b', title: 'Other', hostId: 'host-b' }], 'host-a'), [{ id: 'a', title: 'Own' }]);
  assert.deepEqual(hostExperienceOptions([], 'host-a'), []);
  assert.throws(() => hostExperienceOptions({ error: 'offline' }, 'host-a'));
  assert.throws(() => hostExperienceOptions([{ id: 'missing-contract' }], 'host-a'));
});
