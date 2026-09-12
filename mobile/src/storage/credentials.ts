import * as SecureStore from 'expo-secure-store';
export interface CredentialStorage { read(): Promise<string | null>; write(token: string): Promise<void>; clear(): Promise<void> }
const key = 'ecotour.access-token';
// Serialize writes/deletion: signing out during an in-flight sign-in cannot resurrect a token.
export function serializedStorage(storage: CredentialStorage): CredentialStorage {
  let pending: Promise<unknown> = Promise.resolve();
  function enqueue<T>(operation: () => Promise<T>): Promise<T> {
    const result = pending.then(operation, operation); pending = result.catch(() => undefined); return result;
  }
  return { read: () => enqueue(() => storage.read()), write: token => enqueue(() => storage.write(token)), clear: () => enqueue(() => storage.clear()) };
}
export const credentials = serializedStorage({
  read: () => SecureStore.getItemAsync(key),
  write: token => SecureStore.setItemAsync(key, token, { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY }),
  clear: () => SecureStore.deleteItemAsync(key),
});
