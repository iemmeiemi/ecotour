import type { QueryClient } from '@tanstack/react-query';
import type { EcoTourApi, RegistrationInput } from '../services/api/ecotour';
import type { AuthDto } from '../services/api/dto';
import { ApiError, errorMessage } from '../services/api/errors';
import type { CredentialStorage } from '../storage/credentials';

export const meKey = ['private', 'me'] as const;
export type SessionState = { status: 'restoring' | 'guest' | 'authenticated' | 'unverified'; message?: string; storageError?: boolean };

export class SessionManager {
  private token: string | null = null;
  private generation = 0;
  private checking = false;
  private listeners = new Set<() => void>();
  private state: SessionState = { status: 'restoring' };
  constructor(private readonly api: EcoTourApi, private readonly storage: CredentialStorage, private readonly cache: QueryClient) {}
  getSnapshot = () => this.state;
  subscribe = (listener: () => void) => { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; };
  getToken = () => this.state.status === 'authenticated' ? this.token : null;
  private publish(state: SessionState) { this.state = state; this.listeners.forEach(listener => listener()); }
  private clearPrivateData() {
    // Cancellation is synchronous from the cache's perspective; late responses cannot repopulate removed queries.
    void this.cache.cancelQueries({ queryKey: ['private'] });
    this.cache.removeQueries({ queryKey: ['private'] });
    this.cache.getMutationCache().clear();
  }
  async restore() {
    const generation = ++this.generation;
    this.publish({ status: 'restoring' });
    this.clearPrivateData();
    try {
      const token = await this.storage.read();
      if (generation !== this.generation) return;
      this.token = token;
      if (!token) { this.publish({ status: 'guest' }); return; }
      const user = await this.api.me(token);
      if (generation !== this.generation) return;
      this.cache.setQueryData(meKey, user);
      this.publish({ status: 'authenticated' });
    } catch (error) {
      if (generation !== this.generation) return;
      if (error instanceof ApiError && [401, 403, 404].includes(error.status ?? 0)) {
        await this.logout('Phiên đã hết hạn hoặc tài khoản không còn khả dụng. Vui lòng đăng nhập lại.');
      } else {
        // Do not grant offline access based on a stored token alone, or delete it on a transient network failure.
        this.publish({ status: 'unverified', message: errorMessage(error) });
      }
    }
  }
  async login(email: string, password: string) {
    return this.authenticate(() => this.api.login(email, password));
  }
  async register(input: RegistrationInput) {
    return this.authenticate(() => this.api.register(input));
  }
  async loginWithGoogle(getIdToken: () => Promise<string | null>) {
    // Start the generation before opening native UI so logout invalidates a pending sign-in.
    return this.authenticate(async () => {
      const generation = this.generation;
      const idToken = await getIdToken();
      return idToken && generation === this.generation ? this.api.loginWithGoogle(idToken) : null;
    });
  }
  private async authenticate(request: () => Promise<AuthDto | null>) {
    const generation = ++this.generation;
    const result = await request();
    if (!result || generation !== this.generation) return false;
    const user = await this.api.me(result.accessToken);
    if (generation !== this.generation) return false;
    await this.storage.write(result.accessToken);
    if (generation !== this.generation) return false;
    this.clearPrivateData();
    this.token = result.accessToken;
    this.cache.setQueryData(meKey, user);
    this.publish({ status: 'authenticated' });
    return true;
  }
  async revalidate() {
    if (this.checking || this.state.status !== 'authenticated' || !this.token) return;
    const generation = this.generation;
    const token = this.token;
    this.checking = true;
    try {
      const user = await this.api.me(token);
      if (generation === this.generation) this.cache.setQueryData(meKey, user);
    } catch (error) {
      if (generation !== this.generation) return;
      if (error instanceof ApiError && [401, 403, 404].includes(error.status ?? 0)) {
        await this.logout('Phiên đã hết hạn hoặc tài khoản không còn khả dụng. Vui lòng đăng nhập lại.');
      } else {
        this.clearPrivateData();
        this.publish({ status: 'unverified', message: errorMessage(error) });
      }
    } finally { this.checking = false; }
  }
  async logout(message?: string) {
    const generation = ++this.generation;
    this.token = null;
    this.clearPrivateData();
    this.publish({ status: 'guest', message });
    try { await this.storage.clear(); }
    catch {
      if (generation === this.generation) this.publish({ status: 'guest', storageError: true, message: 'Đã ẩn dữ liệu riêng nhưng chưa xóa được token trên thiết bị. Hãy thử xóa lại.' });
    }
  }
  expire = (requestToken: string) => {
    // Ignore a late 401 from an earlier user's request.
    if (requestToken === this.token) void this.logout('Phiên đã hết hạn. Vui lòng đăng nhập lại.');
  };
}
