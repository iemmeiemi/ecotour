import { ApiClient } from './client';
import { decodeParticipation, decodeParticipations, decodeVerification, decodeVerifications, decodeAuth, decodeBooking, decodeBookings, decodeCollection, decodeCollectionMissionLinks, decodeCollections, decodeCommunities, decodeCommunity, decodeExperience, decodeExperiences, decodeMission, decodeMissions, decodeOccurrence, decodeOccurrences, decodeScan, decodeUser, decodeHostWorkspace, decodeQrCode, decodeQrCodes } from './dto';
// Matches identity/RegisterRequest.java. Confirmation and consent are UI state, not DTO fields.
export type RegistrationInput = { email: string; password: string; displayName: string };
export const createEcoTourApi = (client: ApiClient) => ({
  register: ({ email, password, displayName }: RegistrationInput) => client.request('/api/v1/auth/register', decodeAuth, {
    method: 'POST', body: { email: email.trim(), password, displayName: displayName.trim() },
  }),
  collections: (signal?: AbortSignal) => client.request('/api/v1/collections', decodeCollections, { signal }),
  collection: (id: string, signal?: AbortSignal) => client.request(`/api/v1/collections/${encodeURIComponent(id)}`, decodeCollection, { signal }),
  collectionMissions: (id: string, signal?: AbortSignal) => client.request(`/api/v1/collections/${encodeURIComponent(id)}/missions`, decodeCollectionMissionLinks, { signal }),
  communities: (signal?: AbortSignal) => client.request('/api/v1/communities', decodeCommunities, { signal }),
  community: (id: string, signal?: AbortSignal) => client.request(`/api/v1/communities/${encodeURIComponent(id)}`, decodeCommunity, { signal }),
  missions: (signal?: AbortSignal) => client.request('/api/v1/missions', decodeMissions, { signal }),
  mission: (id: string, signal?: AbortSignal) => client.request(`/api/v1/missions/${encodeURIComponent(id)}`, decodeMission, { signal }),
  experiences: (missionId?: string, signal?: AbortSignal) => client.request(`/api/v1/experiences${missionId ? `?missionId=${encodeURIComponent(missionId)}` : ''}`, decodeExperiences, { signal }),
  experience: (id: string, signal?: AbortSignal) => client.request(`/api/v1/experiences/${encodeURIComponent(id)}`, decodeExperience, { signal }),
  occurrences: (experienceId?: string, signal?: AbortSignal) => client.request(`/api/v1/schedule-occurrences${experienceId ? `?experienceId=${encodeURIComponent(experienceId)}` : ''}`, decodeOccurrences, { signal }),
  occurrence: (id: string, signal?: AbortSignal) => client.request(`/api/v1/schedule-occurrences/${encodeURIComponent(id)}`, decodeOccurrence, { signal }),
  bookings: (token: string, signal?: AbortSignal) => client.request('/api/v1/bookings', decodeBookings, { token, signal }),
  booking: (token: string, id: string, signal?: AbortSignal) => client.request(`/api/v1/bookings/${encodeURIComponent(id)}`, decodeBooking, { token, signal }),
  createBooking: (token: string, occurrenceId: string, body: { quantity: number; voucherCode?: string }) => client.request(`/api/v1/schedule-occurrences/${encodeURIComponent(occurrenceId)}/bookings`, decodeBooking, { method: 'POST', body, token }),
  login: (email: string, password: string) => client.request('/api/v1/auth/login', decodeAuth, { method: 'POST', body: { email: email.trim(), password } }),
  loginWithGoogle: (idToken: string) => client.request('/api/v1/auth/google', decodeAuth, { method: 'POST', body: { idToken } }),
  me: (token: string, signal?: AbortSignal) => client.request('/api/v1/me', decodeUser, { token, signal }),
  hostWorkspace: (token: string, signal?: AbortSignal) => client.request('/api/v1/host/workspace', decodeHostWorkspace, { token, signal }),
  hostQrCodes: (token: string, signal?: AbortSignal) => client.request('/api/v1/qr-codes', decodeQrCodes, { token, signal }),
  hostQrCode: (token: string, id: string, signal?: AbortSignal) => client.request(`/api/v1/qr-codes/${encodeURIComponent(id)}`, decodeQrCode, { token, signal }),
  createHostQr: (token: string, experienceId: string, body: { type: 'LIMITED_USE' | 'PERMANENT'; scanLimit?: number; expiresAt?: string }) => client.request(`/api/v1/experiences/${encodeURIComponent(experienceId)}/qr-codes`, decodeQrCode, { method: 'POST', token, body }),
  revokeHostQr: (token: string, id: string) => client.request(`/api/v1/qr-codes/${encodeURIComponent(id)}`, decodeQrCode, { method: 'PATCH', token, body: { status: 'INACTIVE' } }),
  scan: (token: string, body: { token: string; idempotencyKey: string; missionId?: string; bookingId?: string }) => client.request('/api/v1/qr-codes/scans', decodeScan, { method: 'POST', body, token }),
  participations: (token: string, signal?: AbortSignal) => client.request('/api/v1/participations', decodeParticipations, { token, signal }),
  participation: (token: string, id: string, signal?: AbortSignal) => client.request(`/api/v1/participations/${encodeURIComponent(id)}`, decodeParticipation, { token, signal }),
  startParticipation: (token: string, body: { missionId: string; bookingId?: string }) => client.request('/api/v1/participations', decodeParticipation, { method: 'POST', token, body }),
  verification: (token: string, id: string, signal?: AbortSignal) => client.request(`/api/v1/verifications/${encodeURIComponent(id)}`, decodeVerification, { token, signal }),
  verifications: (token: string, id: string, signal?: AbortSignal) => client.request(`/api/v1/participations/${encodeURIComponent(id)}/verifications`, decodeVerifications, { token, signal }),
  completeWithQr: (token: string, id: string, verificationId: string) => client.request(`/api/v1/participations/${encodeURIComponent(id)}/qr-completion`, decodeParticipation, { method: 'POST', token, body: { verificationId } }),
});
export type EcoTourApi = ReturnType<typeof createEcoTourApi>;
