export type HostQrValues = { experienceId: string; type: string; scanLimit: string; expiresAt: string };
export type HostQrFormState = { error?: string; unresolved?: boolean; values?: HostQrValues };
export type HostExperienceOption = { id: string; title: string };
export type HostQrBody = { type: 'LIMITED_USE' | 'PERMANENT'; scanLimit?: number; expiresAt?: string };

export function validateHostQr(values: HostQrValues, now = Date.now()): { body: HostQrBody; error?: never } | { error: string; body?: never } {
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(values.experienceId)) return { error: 'Select an experience.' };
  if (values.type === 'PERMANENT') return { body: { type: 'PERMANENT' } };
  if (values.type !== 'LIMITED_USE') return { error: 'Select a valid code type.' };
  const scanLimit = Number(values.scanLimit);
  if (!/^\d+$/.test(values.scanLimit) || !Number.isInteger(scanLimit) || scanLimit < 1 || scanLimit > 2147483647) return { error: 'Enter a whole-number scan limit between 1 and 2147483647.' };
  const body: HostQrBody = { type: 'LIMITED_USE', scanLimit };
  if (values.expiresAt) {
    // datetime-local has no offset. Host schedules use Vietnam service time.
    const parsed = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(values.expiresAt);
    if (!parsed) return { error: 'Enter a valid expiry date and time.' };
    const [, year, month, day, hour, minute] = parsed.map(Number);
    const local = new Date(Date.UTC(year, month - 1, day, hour, minute));
    if (local.getUTCFullYear() !== year || local.getUTCMonth() !== month - 1 || local.getUTCDate() !== day || local.getUTCHours() !== hour || local.getUTCMinutes() !== minute) return { error: 'Enter a valid expiry date and time.' };
    const expiry = local.getTime() - 7 * 60 * 60 * 1000;
    if (expiry <= now) return { error: 'Expiry must be in the future (Vietnam time, UTC+7).' };
    body.expiresAt = new Date(expiry).toISOString();
  }
  return { body };
}

export function hostExperienceOptions(value: unknown, hostId: string): HostExperienceOption[] {
  if (!Array.isArray(value)) throw new Error('Invalid experience response');
  return value.map(item => {
    if (!item || typeof item.id !== 'string' || typeof item.title !== 'string' || typeof item.hostId !== 'string') throw new Error('Invalid experience response');
    return item as { id: string; title: string; hostId: string };
  }).filter(item => item.hostId === hostId).map(({ id, title }) => ({ id, title }));
}
