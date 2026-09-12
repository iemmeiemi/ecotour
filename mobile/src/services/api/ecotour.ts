import { ApiClient } from './client';
import { decodeAuth, decodeMission, decodeMissions, decodeScan, decodeUser } from './dto';
export const createEcoTourApi = (client: ApiClient) => ({
  missions: (signal?: AbortSignal) => client.request('/api/v1/missions', decodeMissions, { signal }),
  mission: (id: string, signal?: AbortSignal) => client.request(`/api/v1/missions/${encodeURIComponent(id)}`, decodeMission, { signal }),
  login: (email: string, password: string) => client.request('/api/v1/auth/login', decodeAuth, { method: 'POST', body: { email: email.trim(), password } }),
  me: (token: string, signal?: AbortSignal) => client.request('/api/v1/me', decodeUser, { token, signal }),
  scan: (token: string, body: { token: string; idempotencyKey: string; missionId?: string }) => client.request('/api/v1/qr-codes/scans', decodeScan, { method: 'POST', body, token }),
});
export type EcoTourApi = ReturnType<typeof createEcoTourApi>;
