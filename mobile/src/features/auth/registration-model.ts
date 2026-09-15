import type { RegistrationInput } from '../../services/api/ecotour';

export type RegistrationForm = RegistrationInput & { confirmation: string; accepted: boolean };
export function validateRegistration(form: RegistrationForm) {
  return {
    displayName: !form.displayName.trim() ? 'Enter your full name.' : form.displayName.trim().length > 100 ? 'Use no more than 100 characters.' : undefined,
    email: form.email.trim().length > 320 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()) ? 'Enter a valid email address.' : undefined,
    password: !form.password.trim() || form.password.length < 8 || form.password.length > 72 ? 'Use between 8 and 72 characters.' : undefined,
    confirmation: form.confirmation !== form.password || !form.confirmation ? 'Your passwords must match.' : undefined,
    accepted: !form.accepted ? 'Please accept the terms before creating an account.' : undefined,
  };
}
// Advisory feedback only; backend password length rules remain authoritative.
export function passwordStrength(password: string): { level: number; label: string } {
  if (!password) return { level: 0, label: 'Not entered' };
  const variety = [/[a-z]/, /[A-Z]/, /\d/, /[^a-zA-Z\d]/].filter(pattern => pattern.test(password)).length;
  if (password.length >= 12 && variety >= 3) return { level: 3, label: 'Strong' };
  if (password.length >= 8 && variety >= 2) return { level: 2, label: 'Fair' };
  return { level: 1, label: 'Weak' };
}
