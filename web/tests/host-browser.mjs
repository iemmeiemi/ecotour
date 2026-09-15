// Isolated browser fixtures only. This server never writes to the EcoTour database.
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdir } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import { encode } from 'next-auth/jwt';

if (!process.env.ECOTOUR_PLAYWRIGHT_MODULE) throw new Error('Set ECOTOUR_PLAYWRIGHT_MODULE to the installed Playwright entry point.');
const { chromium } = await import(pathToFileURL(process.env.ECOTOUR_PLAYWRIGHT_MODULE).href);
const id = 'e5555555-5555-4555-8555-555555555555';
const occurrenceId = 'f6666666-6666-4666-8666-666666666666';
const bookingId = 'b7777777-7777-4777-8777-777777777777';
const qrId = 'a8888888-8888-4888-8888-888888888888';
const user = { id: 'test-host', displayName: 'Test Host', role: 'HOST', email: 'host@example.test' };
const experience = { id, hostId: user.id, missionId: 'test-mission', title: 'Harvest Coffee with Ms. Lan', description: 'Harvest coffee with your local host.', price: 250000, currency: 'VND', status: 'PUBLISHED' };
const startsAt = new Date(Date.now() + 86400000).toISOString();
const endsAt = new Date(Date.now() + 93600000).toISOString();
const workspace = { experiences: [experience], occurrences: [{ id: occurrenceId, experienceId: id, startsAt, endsAt, capacity: 6, status: 'AVAILABLE' }], bookings: [{ booking: { id: bookingId, userId: 'test-traveler', occurrenceId, quantity: 2, totalAmount: 500000, currency: 'VND', status: 'CONFIRMED', bookedAt: new Date().toISOString() }, travelerName: 'Test Traveler', missionCompleted: false }] };
let qr = { id: qrId, publicToken: 'a'.repeat(32), payloadUrl: `https://example.test/scan?t=${'a'.repeat(32)}`, type: 'LIMITED_USE', status: 'ACTIVE', scanLimit: 2, scanCount: 0, expiresAt: endsAt, source: 'HOST', createdById: user.id, experienceId: id, missions: [{ id: 'test-mission', title: 'Discover the coffee harvest', slug: 'test-coffee' }], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
let creates = 0;
let revokes = 0;
const api = createServer(async (req, res) => {
  let value;
  if (req.url === '/api/v1/me') value = user;
  else if (req.url === '/api/v1/host/workspace') value = workspace;
  else if (req.url === '/api/v1/experiences') value = [experience];
  else if (req.url === `/api/v1/experiences/${id}`) value = experience;
  else if (req.url === `/api/v1/experiences/${id}/qr-codes` && req.method === 'POST') { creates++; value = qr; res.statusCode = 201; }
  else if (req.url === '/api/v1/qr-codes') value = [qr];
  else if (req.url === `/api/v1/qr-codes/${qrId}`) {
    if (req.method === 'PATCH') { revokes++; qr = { ...qr, status: 'INACTIVE' }; }
    value = qr;
  } else { res.statusCode = 404; value = { message: 'Test endpoint not defined' }; }
  res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(value));
});
await new Promise(resolve => api.listen(0, '127.0.0.1', resolve));
const portFinder = createServer(); await new Promise(resolve => portFinder.listen(0, '127.0.0.1', resolve));
const port = portFinder.address().port; await new Promise(resolve => portFinder.close(resolve));
const base = `http://127.0.0.1:${port}`;
const secret = randomBytes(32).toString('hex');
const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', String(port), '-H', '127.0.0.1'], { cwd: process.cwd(), windowsHide: true, stdio: 'ignore', env: { ...process.env, AUTH_SECRET: secret, AUTH_URL: base, ECOTOUR_API_URL: `http://127.0.0.1:${api.address().port}`, NEXT_PUBLIC_ECOTOUR_API_URL: `http://127.0.0.1:${api.address().port}` } });
let browser;
const screenshots = 'artifacts/host-browser';
try {
  let ready = false;
  for (let i = 0; i < 60; i++) { try { await fetch(base + '/login'); ready = true; break; } catch { await new Promise(resolve => setTimeout(resolve, 500)); } }
  assert.ok(ready, 'Isolated Next server starts');
  browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(base + '/host');
  await page.waitForURL('**/login?**');
  const cookie = await encode({ token: { accessToken: 'isolated-test-token', userId: user.id, name: user.displayName, email: user.email, role: 'HOST' }, secret, salt: 'authjs.session-token', maxAge: 3600 });
  await context.addCookies([{ name: 'authjs.session-token', value: cookie, url: base, httpOnly: true, sameSite: 'Lax' }]);
  await mkdir(screenshots, { recursive: true });
  const paths = ['/host', `/host/experiences/${id}`, `/host/bookings/${bookingId}`, '/host/qr', `/host/qr/codes/${qrId}`];
  const results = [];
  for (const width of [360, 430, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    for (const [index, path] of paths.entries()) {
      const response = await page.goto(base + path); assert.equal(response.status(), 200, path);
      await page.locator('main').waitFor();
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await page.getByRole('heading', { name: 'Workspace unavailable' }).count(), 0, path);
      const geometry = await page.evaluate(() => ({ width: innerWidth, contentWidth: document.documentElement.scrollWidth, font: getComputedStyle(document.querySelector('.host-workspace')).fontFamily }));
      assert.ok(geometry.contentWidth <= width, `No horizontal overflow at ${width}: ${path}`);
      assert.match(geometry.font, /Inter/i);
      await page.screenshot({ path: `${screenshots}/${width}-${index}.png`, fullPage: true });
      results.push({ width, path, ...geometry });
    }
  }
  await page.goto(base + '/host/schedule');
  await page.getByRole('button', { name: 'Calendar', exact: true }).click();
  assert.equal(await page.locator('.host-calendar-grid button').count() >= 28, true);
  await page.getByRole('button', { name: 'Next month' }).click();
  await page.getByRole('button', { name: 'Previous month' }).click();
  await page.goto(base + `/host/qr?experienceId=${id}`);
  await page.getByRole('spinbutton', { name: 'Scan limit' }).fill('2');
  await page.getByRole('button', { name: 'Generate QR', exact: true }).click();
  await page.waitForURL(`**/host/qr/codes/${qrId}`);
  assert.equal(creates, 1);
  const svg = page.locator('.host-qr-square svg'); await svg.waitFor();
  assert.equal(await svg.getAttribute('width'), '190');
  await page.getByRole('link', { name: 'Close code' }).click();
  assert.equal(revokes, 0, 'Closing keeps the code active');
  await page.goto(base + `/host/qr/codes/${qrId}`);
  await page.getByRole('button', { name: 'Revoke credential', exact: true }).click();
  await page.getByRole('button', { name: 'Revoke', exact: true }).click();
  await page.getByText('Revoked', { exact: true }).waitFor();
  assert.equal(revokes, 1);
  assert.equal(await page.locator('.host-qr-square svg').count(), 0);
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ passed: true, fixtureOnly: true, screenshots, pages: results.length, creates, revokes, results }, null, 2));
} finally {
  await browser?.close();
  server.kill();
  await new Promise(resolve => api.close(resolve));
}
