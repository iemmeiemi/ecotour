import { registrationFixture } from '../../../fixtures/testing';
import { validateRegistration } from '../registration-model';
const form = { ...registrationFixture, confirmation: registrationFixture.password, accepted: true };
test('validates backend limits without inventing character-class requirements', () => {
  expect(Object.values(validateRegistration(form)).some(Boolean)).toBe(false);
  expect(validateRegistration({ ...form, password: 'abcdefgh', confirmation: 'abcdefgh' }).password).toBeUndefined();
  expect(validateRegistration({ ...form, password: 'a'.repeat(73) }).password).toBeDefined();
  expect(validateRegistration({ ...form, displayName: 'a'.repeat(101) }).displayName).toBeDefined();
  expect(validateRegistration({ ...form, email: 'a'.repeat(321) + '@example.test' }).email).toBeDefined();
});
