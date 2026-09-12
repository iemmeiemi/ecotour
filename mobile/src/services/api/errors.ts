export type ErrorKind = 'network' | 'timeout' | 'validation' | 'unauthorized' | 'forbidden' | 'not-found' | 'server' | 'http' | 'contract' | 'configuration';
export class ApiError extends Error {
  constructor(public readonly kind: ErrorKind, message: string, public readonly status?: number, public readonly code?: string) {
    super(message);
    this.name = 'ApiError';
  }
}
export function httpError(status: number, body: unknown): ApiError {
  const record = typeof body === 'object' && body !== null ? body as Record<string, unknown> : {};
  const code = typeof record.code === 'string' ? record.code : undefined;
  const message = typeof record.message === 'string' ? record.message : undefined;
  if (status === 401) return new ApiError('unauthorized', 'Phiên không hợp lệ hoặc đã hết hạn. Vui lòng đăng nhập lại.', status, code);
  if (status === 403) return new ApiError('forbidden', 'Bạn không có quyền thực hiện thao tác này.', status, code);
  if (status === 400 || status === 422) return new ApiError('validation', message ?? 'Vui lòng kiểm tra thông tin đã nhập.', status, code);
  if (status === 404) return new ApiError('not-found', 'Không tìm thấy nội dung này.', status, code);
  if (status >= 500) return new ApiError('server', 'Máy chủ đang gặp sự cố. Vui lòng thử lại.', status, code);
  return new ApiError('http', message ?? 'Không thể thực hiện yêu cầu.', status, code);
}
export const errorMessage = (error: unknown) => error instanceof Error ? error.message : 'Đã xảy ra lỗi. Vui lòng thử lại.';
