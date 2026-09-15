export function authReturnTo(value: unknown): string {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return '/me';
  try {
    const target = new URL(value, 'https://ecotour.invalid');
    if (target.origin !== 'https://ecotour.invalid') return '/me';
    return target.pathname + target.search;
  } catch { return '/me'; }
}
