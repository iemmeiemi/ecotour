import { ApiClient } from '../client';
import { createEcoTourApi } from '../ecotour';
import { missionFixture, userFixture } from '../../../fixtures/testing';

function response(body: unknown, status = 200): Response { return { ok: status >= 200 && status < 300, status, json: async () => body } as Response; }
const fetcher = jest.fn<ReturnType<typeof fetch>, Parameters<typeof fetch>>();
const expired = jest.fn();
const client = new ApiClient({ baseUrl: () => 'https://api.example.test', fetcher, onUnauthorized: expired, timeoutMs: 10 });
const api = createEcoTourApi(client);
beforeEach(() => jest.clearAllMocks());
test('catalog uses real contract shape and no bearer token', async () => {
  fetcher.mockResolvedValue(response([missionFixture]));
  await expect(api.missions()).resolves.toEqual([missionFixture]);
  expect(fetcher).toHaveBeenCalledWith('https://api.example.test/api/v1/missions', expect.objectContaining({ headers: { Accept: 'application/json' } }));
});
test('me sends the supplied bearer token', async () => {
  fetcher.mockResolvedValue(response(userFixture));
  await api.me('token');
  expect(fetcher).toHaveBeenCalledWith('https://api.example.test/api/v1/me', expect.objectContaining({ headers: expect.objectContaining({ Authorization: 'Bearer token' }), redirect: 'error' }));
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
