// Contracts: MissionApi.Response, UserResponse, AuthResponse, QrApi.ScanResponse.
export type UserDto = { id: string; email: string; displayName: string; role: 'TRAVELER' | 'HOST' | 'ADMIN' };
export type AuthDto = { accessToken: string; tokenType: 'Bearer'; user: UserDto };
export type MissionDto = { id: string; communityId: string; title: string; slug: string; description: string | null; status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'; createdAt: string; updatedAt: string };
export type ScanResult = 'SUCCESS' | 'INVALID' | 'EXPIRED' | 'SCAN_LIMIT_REACHED' | 'INACTIVE' | 'MISSION_MISMATCH' | 'PENDING_ADDITIONAL_VERIFICATION';
export type ScanDto = {
  result: ScanResult; qrCodeId: string | null; missions: { id: string; title: string; slug: string }[];
  verificationId: string | null; participationId: string | null; participationStatus: string | null;
  verificationRecorded: boolean; completionChanged: boolean; message: string;
};
function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Expected object');
  return value as Record<string, unknown>;
}
function string(value: unknown): string { if (typeof value !== 'string') throw new Error('Expected string'); return value; }
function nullable(value: unknown): string | null { return value === null ? null : string(value); }
function boolean(value: unknown): boolean { if (typeof value !== 'boolean') throw new Error('Expected boolean'); return value; }
function oneOf<T extends string>(value: unknown, values: readonly T[]): T {
  if (!values.includes(value as T)) throw new Error('Invalid enum'); return value as T;
}
export function decodeUser(value: unknown): UserDto {
  const v = record(value);
  return { id: string(v.id), email: string(v.email), displayName: string(v.displayName), role: oneOf(v.role, ['TRAVELER', 'HOST', 'ADMIN']) };
}
export function decodeAuth(value: unknown): AuthDto {
  const v = record(value); const accessToken = string(v.accessToken);
  if (!accessToken) throw new Error('Empty token');
  return { accessToken, tokenType: oneOf(v.tokenType, ['Bearer']), user: decodeUser(v.user) };
}
export function decodeMission(value: unknown): MissionDto {
  const v = record(value);
  return { id: string(v.id), communityId: string(v.communityId), title: string(v.title), slug: string(v.slug), description: nullable(v.description), status: oneOf(v.status, ['DRAFT', 'PUBLISHED', 'ARCHIVED']), createdAt: string(v.createdAt), updatedAt: string(v.updatedAt) };
}
export function decodeMissions(value: unknown): MissionDto[] {
  if (!Array.isArray(value)) throw new Error('Expected list'); return value.map(decodeMission);
}
export function decodeScan(value: unknown): ScanDto {
  const v = record(value);
  if (!Array.isArray(v.missions)) throw new Error('Expected missions');
  return {
    result: oneOf(v.result, ['SUCCESS', 'INVALID', 'EXPIRED', 'SCAN_LIMIT_REACHED', 'INACTIVE', 'MISSION_MISMATCH', 'PENDING_ADDITIONAL_VERIFICATION']),
    qrCodeId: nullable(v.qrCodeId), verificationId: nullable(v.verificationId), participationId: nullable(v.participationId), participationStatus: nullable(v.participationStatus),
    verificationRecorded: boolean(v.verificationRecorded), completionChanged: boolean(v.completionChanged), message: string(v.message),
    missions: v.missions.map(value => { const m = record(value); return { id: string(m.id), title: string(m.title), slug: string(m.slug) }; }),
  };
}
