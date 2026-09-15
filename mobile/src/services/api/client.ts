import { ApiError, httpError } from './errors';

type Options = { method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'; body?: unknown; token?: string; signal?: AbortSignal };
type Dependencies = { baseUrl: () => string; fetcher?: (input: string, init?: RequestInit) => Promise<Response>; timeoutMs?: number; onUnauthorized?: (token: string) => void };
export class ApiClient {
  constructor(private readonly dependencies: Dependencies) {}
  async request<T>(path: string, decode: (value: unknown) => T, options: Options = {}): Promise<T> {
    // Callers supply relative API paths only; QR payloads never become request URLs.
    if (!path.startsWith('/api/v1/') || path.includes('..') || path.includes('://')) throw new ApiError('configuration', 'Đường dẫn API không hợp lệ.');
    let base: string;
    try { base = this.dependencies.baseUrl(); } catch (error) { throw new ApiError('configuration', error instanceof Error ? error.message : 'Cấu hình API không hợp lệ.'); }
    const controller = new AbortController();
    let timedOut = false;
    const cancel = () => controller.abort();
    options.signal?.addEventListener('abort', cancel);
    if (options.signal?.aborted) controller.abort();
    const timer = setTimeout(() => { timedOut = true; controller.abort(); }, this.dependencies.timeoutMs ?? 12000);
    try {
      const response = await (this.dependencies.fetcher ?? fetch)(`${base}${path}`, {
        method: options.method ?? 'GET',
        headers: { Accept: 'application/json', ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}) },
        body: options.body ? JSON.stringify(options.body) : undefined,
        signal: controller.signal,
        redirect: 'error',
      });
      const body: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        if (response.status === 401 && options.token) this.dependencies.onUnauthorized?.(options.token);
        throw httpError(response.status, body);
      }
      try { return decode(body); } catch { throw new ApiError('contract', 'Dữ liệu máy chủ không đúng định dạng.'); }
    } catch (error) {
      if (error instanceof ApiError) throw error;
      if (options.signal?.aborted) throw error;
      throw new ApiError(timedOut ? 'timeout' : 'network', timedOut ? 'Máy chủ phản hồi quá lâu. Vui lòng thử lại.' : 'Không kết nối được EcoTour. Kiểm tra mạng và địa chỉ API.');
    } finally {
      clearTimeout(timer);
      options.signal?.removeEventListener('abort', cancel);
    }
  }
}
