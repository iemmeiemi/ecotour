export function parseApiUrl(value: string | undefined): string {
  if (!value?.trim()) throw new Error('Thiếu EXPO_PUBLIC_API_URL. Xem mobile/README.md.');
  const url = new URL(value.trim());
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash || url.pathname !== '/') {
    throw new Error('EXPO_PUBLIC_API_URL phải là origin HTTP(S), không có path hoặc credential.');
  }
  if (!__DEV__ && url.protocol !== 'https:') throw new Error('Bản release yêu cầu API HTTPS.');
  return url.origin;
}

// Read lazily so configuration failures can be displayed, rather than crash at import.
export const getApiUrl = () => parseApiUrl(process.env.EXPO_PUBLIC_API_URL);
