import { QueryClient } from '@tanstack/react-query';
import { SessionManager, meKey } from '../session-manager';
import { serializedStorage } from '../../storage/credentials';
import { userFixture, registrationFixture } from '../../fixtures/testing';
import { ApiError } from '../../services/api/errors';
import type { EcoTourApi } from '../../services/api/ecotour';
import { deferred } from '../../utils/deferred';
import type { UserDto } from '../../services/api/dto';

function setup() {
  const api = { me: jest.fn().mockResolvedValue(userFixture), register: jest.fn().mockResolvedValue({ accessToken: 'registered-token', tokenType: 'Bearer', user: userFixture }), login: jest.fn().mockResolvedValue({ accessToken: 'new-token', tokenType: 'Bearer', user: userFixture }),
    loginWithGoogle: jest.fn().mockResolvedValue({ accessToken: 'google-session-token', tokenType: 'Bearer', user: userFixture }) };
  const storage = { read: jest.fn().mockResolvedValue('saved-token'), write: jest.fn().mockResolvedValue(undefined), clear: jest.fn().mockResolvedValue(undefined) };
  const cache = new QueryClient({ defaultOptions: { queries: { gcTime: Infinity, retry: false } } });
  const session = new SessionManager(api as unknown as EcoTourApi, storage, cache);
  return { api, storage, cache, session };
}
test('does not authenticate until backend confirms stored token', async () => {
  const { api, session, cache } = setup(); const request = deferred<UserDto>(); api.me.mockReturnValue(request.promise);
  const restore = session.restore();
  expect(session.getSnapshot().status).toBe('restoring'); expect(session.getToken()).toBeNull();
  request.resolve(userFixture); await restore;
  expect(session.getSnapshot().status).toBe('authenticated'); expect(cache.getQueryData(meKey)).toEqual(userFixture);
});

test('registration verifies me before persisting credentials or authenticating', async () => {
  const { api, session, storage } = setup();
  const pending = deferred<UserDto>(); api.me.mockReturnValue(pending.promise);
  const registration = session.register(registrationFixture); await Promise.resolve();
  expect(storage.write).not.toHaveBeenCalled(); expect(session.getToken()).toBeNull();
  pending.resolve(userFixture); await expect(registration).resolves.toBe(true);
  expect(api.me).toHaveBeenCalledWith('registered-token'); expect(storage.write).toHaveBeenCalledWith('registered-token');
});

test('logout invalidates a pending registration response', async () => {
  const { api, session, storage } = setup();
  const pending = deferred<UserDto>(); api.me.mockReturnValue(pending.promise);
  const registration = session.register(registrationFixture); await Promise.resolve();
  await session.logout(); pending.resolve(userFixture); await expect(registration).resolves.toBe(false);
  expect(storage.write).not.toHaveBeenCalled(); expect(session.getSnapshot().status).toBe('guest');
});
test('expired stored token is deleted and private data removed', async () => {
  const { api, session, storage, cache } = setup(); api.me.mockRejectedValue(new ApiError('unauthorized', 'expired', 401));
  cache.setQueryData(meKey, userFixture); await session.restore();
  expect(session.getSnapshot().status).toBe('guest'); expect(storage.clear).toHaveBeenCalled(); expect(cache.getQueryData(meKey)).toBeUndefined();
});
test('network failure preserves credential but hides private data until retry succeeds', async () => {
  const { api, session, storage, cache } = setup(); api.me.mockRejectedValueOnce(new ApiError('network', 'offline'));
  await session.restore(); expect(session.getSnapshot().status).toBe('unverified'); expect(session.getToken()).toBeNull(); expect(storage.clear).not.toHaveBeenCalled(); expect(cache.getQueryData(meKey)).toBeUndefined();
  await session.restore(); expect(session.getSnapshot().status).toBe('authenticated');
});
test('logout removes private cache and credentials but keeps public catalog', async () => {
  const { session, storage, cache } = setup(); await session.restore(); cache.setQueryData(['public', 'missions'], []);
  await session.logout();
  expect(session.getToken()).toBeNull(); expect(storage.clear).toHaveBeenCalledTimes(1); expect(cache.getQueryData(meKey)).toBeUndefined(); expect(cache.getQueryData(['public', 'missions'])).toEqual([]);
});
test('late restore response cannot resurrect logged-out user', async () => {
  const { session, api, cache } = setup(); const request = deferred<UserDto>(); api.me.mockReturnValue(request.promise);
  const restore = session.restore(); await Promise.resolve(); await session.logout(); request.resolve(userFixture); await restore;
  expect(session.getSnapshot().status).toBe('guest'); expect(cache.getQueryData(meKey)).toBeUndefined();
});
test('login saves only token and verifies me; stale 401 cannot end the new session', async () => {
  const { session, storage, api } = setup(); await session.login('test@example.test', 'password');
  expect(api.me).toHaveBeenCalledWith('new-token'); expect(storage.write).toHaveBeenCalledWith('new-token');
  session.expire('old-token'); expect(session.getSnapshot().status).toBe('authenticated');
  session.expire('new-token'); expect(session.getSnapshot().status).toBe('guest');
});
test('SecureStore deletion failure is surfaced and retryable', async () => {
  const { session, storage } = setup(); await session.restore(); storage.clear.mockRejectedValueOnce(new Error('locked'));
  await session.logout(); expect(session.getSnapshot().storageError).toBe(true); expect(session.getToken()).toBeNull();
  await session.logout(); expect(session.getSnapshot().storageError).toBeUndefined();
});
test('serialized deletion waits for pending token write', async () => {
  const pending = deferred<void>(); const raw = { read: jest.fn(), write: jest.fn(() => pending.promise), clear: jest.fn(async () => undefined) };
  const storage = serializedStorage(raw); const write = storage.write('token'); const clear = storage.clear();
  await Promise.resolve(); expect(raw.clear).not.toHaveBeenCalled(); pending.resolve(); await write; await clear; expect(raw.clear).toHaveBeenCalledTimes(1);
});
test('foreground verification preserves authenticated navigation while request is pending', async () => {
  const { session, api } = setup(); await session.restore();
  const request = deferred<UserDto>(); api.me.mockReturnValue(request.promise);
  const checking = session.revalidate(); expect(session.getSnapshot().status).toBe('authenticated');
  request.resolve(userFixture); await checking; expect(session.getSnapshot().status).toBe('authenticated');
});

test('Google login verifies the backend session before storing its token', async () => {
  const { session, api, storage, cache } = setup();
  const request = deferred<UserDto>(); api.me.mockReturnValue(request.promise);
  const login = session.loginWithGoogle(async () => 'google-id-token');
  await Promise.resolve(); await Promise.resolve(); await Promise.resolve();
  expect(storage.write).not.toHaveBeenCalled(); expect(session.getToken()).toBeNull();
  request.resolve(userFixture); await expect(login).resolves.toBe(true);
  expect(api.loginWithGoogle).toHaveBeenCalledWith('google-id-token');
  expect(api.me).toHaveBeenCalledWith('google-session-token');
  expect(storage.write).toHaveBeenCalledWith('google-session-token');
  expect(cache.getQueryData(meKey)).toEqual(userFixture);
});

test('cancelled Google selection never calls the backend or saves credentials', async () => {
  const { session, api, storage } = setup();
  await expect(session.loginWithGoogle(async () => null)).resolves.toBe(false);
  expect(api.loginWithGoogle).not.toHaveBeenCalled(); expect(storage.write).not.toHaveBeenCalled();
});

test('logout while Google account picker is open prevents late sign-in', async () => {
  const { session, api, storage } = setup(); const selection = deferred<string | null>();
  const login = session.loginWithGoogle(() => selection.promise);
  await session.logout(); selection.resolve('late-google-id-token');
  await expect(login).resolves.toBe(false);
  expect(api.loginWithGoogle).not.toHaveBeenCalled(); expect(storage.write).not.toHaveBeenCalled();
  expect(session.getSnapshot().status).toBe('guest');
});

test('Google backend rejection or failed me validation does not persist a session', async () => {
  const { session, api, storage } = setup();
  api.loginWithGoogle.mockRejectedValueOnce(new ApiError('unauthorized', 'invalid Google token', 401));
  await expect(session.loginWithGoogle(async () => 'invalid-id-token')).rejects.toMatchObject({ status: 401 });
  expect(api.me).not.toHaveBeenCalled();
  api.me.mockRejectedValueOnce(new ApiError('network', 'offline'));
  await expect(session.loginWithGoogle(async () => 'google-id-token')).rejects.toMatchObject({ kind: 'network' });
  expect(storage.write).not.toHaveBeenCalled(); expect(session.getToken()).toBeNull();
});
