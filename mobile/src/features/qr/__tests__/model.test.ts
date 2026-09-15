import { extractQrToken, scanSummary } from '../model';
import { scanFixture } from '../../../fixtures/testing';
const token = 'a'.repeat(32);
test('accepts backend token or payload URL without following that URL', () => {
  expect(extractQrToken(token)).toBe(token);
  expect(extractQrToken(`https://untrusted.example/scan?t=${token}`)).toBe(token);
});
test.each(['javascript:alert(1)', 'garbage', 'https://example.com', `https://example.com/admin?t=${token}`, ''])('rejects invalid payload %s', value => expect(extractQrToken(value)).toBeNull());
test('SUCCESS alone does not claim verification or completion', () => {
  const summary = scanSummary(scanFixture);
  expect(summary.verification).toContain('No verification'); expect(summary.completion).toContain('does not complete');
});
