// Optional live local-backend smoke test. Never prints passwords/access tokens.
import { randomBytes } from 'node:crypto';
const base = process.env.SMOKE_API_URL ?? 'http://localhost:8080';
async function request(path, options = {}) {
  const response = await fetch(`${base}/api/v1${path}`, { ...options, signal: AbortSignal.timeout(12000), headers: { 'Content-Type': 'application/json', ...options.headers } });
  const body = await response.json();
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  return body;
}
const missions = await request('/missions');
if (!Array.isArray(missions)) throw new Error('Missions contract is not an array');
console.log(`PASS public catalog: ${missions.length} mission(s)`);
if (missions[0]) {
  const detail = await request(`/missions/${missions[0].id}`);
  if (detail.id !== missions[0].id) throw new Error('Detail ID mismatch');
  console.log('PASS mission detail by UUID');
}
let email = process.env.SMOKE_EMAIL;
let password = process.env.SMOKE_PASSWORD;
if (process.argv.includes('--create-test-user')) {
  if (!['localhost', '127.0.0.1'].includes(new URL(base).hostname)) throw new Error('Test-account creation only allowed against local backend');
  email = `mobile-smoke-${Date.now()}@example.test`;
  password = randomBytes(20).toString('hex');
  await request('/auth/register', { method: 'POST', body: JSON.stringify({ email, password, displayName: 'Mobile integration test' }) });
  console.log('Created a local traveler test account (retained in dev DB).');
}
if (email && password) {
  const login = await request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
  const me = await request('/me', { headers: { Authorization: `Bearer ${login.accessToken}` } });
  if (me.email !== email || me.id !== login.user.id) throw new Error('Session identity mismatch');
  console.log('PASS credentials login + bearer /me');
  const scan = await request('/qr-codes/scans', { method: 'POST', headers: { Authorization: `Bearer ${login.accessToken}` }, body: JSON.stringify({ token: 'not-a-real-qr', idempotencyKey: randomBytes(16).toString('hex') }) });
  if (scan.result !== 'INVALID' || scan.verificationRecorded || scan.completionChanged) throw new Error('Invalid QR must not verify or complete a mission');
  console.log('PASS authenticated invalid QR: no verification or completion');
} else console.log('SKIP login: supply SMOKE_EMAIL/SMOKE_PASSWORD or use --create-test-user against local dev DB');
const invalid = await fetch(`${base}/api/v1/me`, { headers: { Authorization: 'Bearer invalid' }, signal: AbortSignal.timeout(12000) });
if (invalid.status !== 401) throw new Error(`Expected 401, received ${invalid.status}`);
console.log('PASS invalid session rejected with 401');
