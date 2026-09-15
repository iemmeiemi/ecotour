import { ApiClient } from '../client';
import { createEcoTourApi } from '../ecotour';
import { bookingFixture, experienceFixture, missionFixture, occurrenceFixture, registrationFixture, userFixture } from '../../../fixtures/testing';

function response(body: unknown, status = 200): Response { return { ok: status >= 200 && status < 300, status, json: async () => body } as Response; }
const fetcher = jest.fn<ReturnType<typeof fetch>, Parameters<typeof fetch>>();
const expired = jest.fn();
const client = new ApiClient({ baseUrl: () => 'https://api.example.test', fetcher, onUnauthorized: expired, timeoutMs: 10 });
const api = createEcoTourApi(client);
beforeEach(() => jest.clearAllMocks());

test('registration sends the documented fields and decodes the created session', async () => {
  const auth = { accessToken: 'new-session', tokenType: 'Bearer', user: userFixture };
  fetcher.mockResolvedValue(response(auth, 201));
  await expect(api.register({ ...registrationFixture, displayName: ` ${registrationFixture.displayName} `, email: ` ${registrationFixture.email} ` })).resolves.toEqual(auth);
  expect(fetcher).toHaveBeenCalledWith('https://api.example.test/api/v1/auth/register', expect.objectContaining({
    method: 'POST', body: JSON.stringify({ email: registrationFixture.email, password: registrationFixture.password, displayName: registrationFixture.displayName }),
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
  }));
  fetcher.mockResolvedValue(response({ code: 'email_taken', message: 'Duplicate' }, 409));
  await expect(api.register(registrationFixture)).rejects.toMatchObject({ status: 409, code: 'email_taken' });
});
test('catalog uses real contract shape and no bearer token', async () => {
  fetcher.mockResolvedValue(response([missionFixture]));
  await expect(api.missions()).resolves.toEqual([missionFixture]);
  expect(fetcher).toHaveBeenCalledWith('https://api.example.test/api/v1/missions', expect.objectContaining({ headers: { Accept: 'application/json' } }));
});
test('experience checkout contracts use occurrence booking endpoint and bearer token', async () => {
  fetcher.mockResolvedValueOnce(response([experienceFixture]));
  await expect(api.experiences(missionFixture.id)).resolves.toEqual([experienceFixture]);
  expect(fetcher).toHaveBeenLastCalledWith(`https://api.example.test/api/v1/experiences?missionId=${missionFixture.id}`, expect.objectContaining({ headers: { Accept: 'application/json' } }));

  fetcher.mockResolvedValueOnce(response([occurrenceFixture]));
  await expect(api.occurrences(experienceFixture.id)).resolves.toEqual([occurrenceFixture]);
  expect(fetcher).toHaveBeenLastCalledWith(`https://api.example.test/api/v1/schedule-occurrences?experienceId=${experienceFixture.id}`, expect.objectContaining({ headers: { Accept: 'application/json' } }));

  fetcher.mockResolvedValueOnce(response(bookingFixture, 201));
  await expect(api.createBooking('checkout-token', occurrenceFixture.id, { quantity: 2 })).resolves.toEqual(bookingFixture);
  expect(fetcher).toHaveBeenLastCalledWith(`https://api.example.test/api/v1/schedule-occurrences/${occurrenceFixture.id}/bookings`, expect.objectContaining({
    method: 'POST',
    body: JSON.stringify({ quantity: 2 }),
    headers: { Accept: 'application/json', 'Content-Type': 'application/json', Authorization: 'Bearer checkout-token' },
  }));
});
test('me sends the supplied bearer token', async () => {
  fetcher.mockResolvedValue(response(userFixture));
  await api.me('token');
  expect(fetcher).toHaveBeenCalledWith('https://api.example.test/api/v1/me', expect.objectContaining({ headers: expect.objectContaining({ Authorization: 'Bearer token' }), redirect: 'error' }));
});

test('Google login exchanges only the ID token without an existing bearer', async () => {
  const auth = { accessToken: 'ecotour-token', tokenType: 'Bearer', user: userFixture };
  fetcher.mockResolvedValue(response(auth));
  await expect(api.loginWithGoogle('google-id-token')).resolves.toEqual(auth);
  expect(fetcher).toHaveBeenCalledWith('https://api.example.test/api/v1/auth/google', expect.objectContaining({
    method: 'POST', body: JSON.stringify({ idToken: 'google-id-token' }),
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
  }));
  fetcher.mockResolvedValue(response({ code: 'invalid_google_token' }, 401));
  await expect(api.loginWithGoogle('invalid-token')).rejects.toMatchObject({ status: 401 });
  expect(expired).not.toHaveBeenCalled();
});
test('login 401 does not expire another session', async () => {
  fetcher.mockResolvedValue(response({ code: 'unauthorized' }, 401));
  await expect(api.login('wrong@example.test', 'wrong')).rejects.toMatchObject({ kind: 'unauthorized' });
  expect(expired).not.toHaveBeenCalled();
  await expect(api.me('expired')).rejects.toMatchObject({ status: 401 });
  expect(expired).toHaveBeenCalledWith('expired');
});
test.each([[400, 'validation'], [403, 'forbidden'], [404, 'not-found'], [500, 'server']])('maps HTTP %s', async (status, kind) => {
  fetcher.mockResolvedValue(response({ code: 'error', message: 'backend error' }, status as number));
  await expect(api.missions()).rejects.toMatchObject({ kind });
});
test('malformed success response is not silently replaced by fixtures', async () => {
  fetcher.mockResolvedValue(response([{ id: 1 }]));
  await expect(api.missions()).rejects.toMatchObject({ kind: 'contract' });
});
test('network failure stays a failure', async () => {
  fetcher.mockRejectedValue(new TypeError('network failed'));
  await expect(api.missions()).rejects.toMatchObject({ kind: 'network' });
});
test('aborts timed out requests', async () => {
  fetcher.mockImplementation((_url, init) => new Promise((_resolve, reject) => init?.signal?.addEventListener('abort', () => reject(new Error('aborted')))));
  await expect(api.missions()).rejects.toMatchObject({ kind: 'timeout' });
});
test('scan stays on configured API and carries idempotency key', async () => {
  fetcher.mockResolvedValue(response({}, 400));
  const body = { token: 'abc', idempotencyKey: 'attempt-1' };
  await expect(api.scan('user-token', body)).rejects.toMatchObject({ kind: 'validation' });
  expect(fetcher).toHaveBeenCalledTimes(1);
  expect(fetcher).toHaveBeenCalledWith('https://api.example.test/api/v1/qr-codes/scans', expect.objectContaining({ method: 'POST', body: JSON.stringify(body) }));
});
