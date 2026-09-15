// Contracts: MissionApi.Response, UserResponse, AuthResponse, QrApi.ScanResponse.
export type UserDto = { id: string; email: string; displayName: string; role: 'TRAVELER' | 'HOST' | 'ADMIN' };
export type AuthDto = { accessToken: string; tokenType: 'Bearer'; user: UserDto };
export type MissionDto = { id: string; communityId: string; title: string; slug: string; description: string | null; status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'; createdAt: string; updatedAt: string };
export type CommunityDto = { id: string; name: string; slug: string; description: string | null; status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'; createdAt: string; updatedAt: string };
export type CollectionDto = { id: string; name: string; slug: string; description: string | null; status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'; createdAt: string; updatedAt: string };
export type CollectionMissionLinkDto = { collectionId: string; missionId: string; sortOrder: number | null; missionTitle: string; missionSlug: string; missionStatus: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED' };
export type ExperienceDto = { id: string; missionId: string; hostId: string; title: string; description: string | null; price: number; currency: string; defaultSlotCapacity: number; status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'; createdAt: string; updatedAt: string };
export type OccurrenceDto = { id: string; experienceId: string; availabilityRuleId: string | null; startsAt: string; endsAt: string; capacity: number; status: 'AVAILABLE' | 'FULL' | 'CANCELLED' | 'COMPLETED'; createdAt: string; updatedAt: string };
export type BookingDto = { id: string; userId: string; occurrenceId: string; quantity: number; unitPrice: number; discountAmount: number; voucherCode: string | null; totalAmount: number; currency: string; status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED'; bookedAt: string; createdAt: string; updatedAt: string };
export type ScanResult = 'SUCCESS' | 'INVALID' | 'EXPIRED' | 'SCAN_LIMIT_REACHED' | 'INACTIVE' | 'MISSION_MISMATCH' | 'PENDING_ADDITIONAL_VERIFICATION';
export type ScanDto = {
  result: ScanResult; qrCodeId: string | null; missions: { id: string; title: string; slug: string }[];
  verificationId: string | null; participationId: string | null; participationStatus: string | null;
  verificationRecorded: boolean; completionChanged: boolean; message: string;
};
export type HostBookingRowDto = { booking: BookingDto; travelerName: string; missionCompleted: boolean };
export type HostWorkspaceDto = { experiences: ExperienceDto[]; occurrences: OccurrenceDto[]; bookings: HostBookingRowDto[] };
export type QrCodeDto = { id: string; publicToken: string; payloadUrl: string; type: 'LIMITED_USE' | 'PERMANENT'; status: 'ACTIVE' | 'INACTIVE'; scanLimit: number | null; scanCount: number; expiresAt: string | null; source: 'ADMIN' | 'HOST'; createdById: string; experienceId: string | null; missions: { id: string; title: string; slug: string }[]; createdAt: string; updatedAt: string };
export type ParticipationDto = { id: string; userId: string; missionId: string; bookingId: string | null; participationType: 'HOSTED' | 'SELF_GUIDED'; status: 'STARTED' | 'IN_PROGRESS' | 'COMPLETED'; startedAt: string; completedAt: string | null; createdAt: string; updatedAt: string };
export type VerificationDto = { id: string; participationId: string; verificationType: string; status: string; evidenceRef: string | null; verifiedAt: string | null };
export function decodeParticipation(value: unknown): ParticipationDto {
  const v = record(value);
  return { id: string(v.id), userId: string(v.userId), missionId: string(v.missionId), bookingId: nullable(v.bookingId), participationType: oneOf(v.participationType, ['HOSTED', 'SELF_GUIDED']), status: oneOf(v.status, ['STARTED', 'IN_PROGRESS', 'COMPLETED']), startedAt: string(v.startedAt), completedAt: nullable(v.completedAt), createdAt: string(v.createdAt), updatedAt: string(v.updatedAt) };
}
export function decodeParticipations(value: unknown): ParticipationDto[] {
  if (!Array.isArray(value)) throw new Error('Expected participations'); return value.map(decodeParticipation);
}
export function decodeVerification(value: unknown): VerificationDto {
  const v = record(value);
  return { id: string(v.id), participationId: string(v.participationId), verificationType: string(v.verificationType), status: string(v.status), evidenceRef: nullable(v.evidenceRef), verifiedAt: nullable(v.verifiedAt) };
}
export function decodeVerifications(value: unknown): VerificationDto[] {
  if (!Array.isArray(value)) throw new Error('Expected verifications'); return value.map(decodeVerification);
}
function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Expected object');
  return value as Record<string, unknown>;
}
function string(value: unknown): string { if (typeof value !== 'string') throw new Error('Expected string'); return value; }
function nullable(value: unknown): string | null { return value === null ? null : string(value); }
function boolean(value: unknown): boolean { if (typeof value !== 'boolean') throw new Error('Expected boolean'); return value; }
function numberOrNull(value: unknown): number | null { if (value === null) return null; if (typeof value !== 'number') throw new Error('Expected number'); return value; }
function number(value: unknown): number { if (typeof value !== 'number') throw new Error('Expected number'); return value; }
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
export function decodeCommunity(value: unknown): CommunityDto {
  const v = record(value);
  return { id: string(v.id), name: string(v.name), slug: string(v.slug), description: nullable(v.description), status: oneOf(v.status, ['DRAFT', 'PUBLISHED', 'ARCHIVED']), createdAt: string(v.createdAt), updatedAt: string(v.updatedAt) };
}
export function decodeCommunities(value: unknown): CommunityDto[] {
  if (!Array.isArray(value)) throw new Error('Expected list'); return value.map(decodeCommunity);
}
export function decodeCollection(value: unknown): CollectionDto {
  const v = record(value);
  return { id: string(v.id), name: string(v.name), slug: string(v.slug), description: nullable(v.description), status: oneOf(v.status, ['DRAFT', 'PUBLISHED', 'ARCHIVED']), createdAt: string(v.createdAt), updatedAt: string(v.updatedAt) };
}
export function decodeCollections(value: unknown): CollectionDto[] {
  if (!Array.isArray(value)) throw new Error('Expected list'); return value.map(decodeCollection);
}
export function decodeCollectionMissionLink(value: unknown): CollectionMissionLinkDto {
  const v = record(value);
  return {
    collectionId: string(v.collectionId), missionId: string(v.missionId), sortOrder: numberOrNull(v.sortOrder),
    missionTitle: string(v.missionTitle), missionSlug: string(v.missionSlug), missionStatus: oneOf(v.missionStatus, ['DRAFT', 'PUBLISHED', 'ARCHIVED']),
  };
}
export function decodeCollectionMissionLinks(value: unknown): CollectionMissionLinkDto[] {
  if (!Array.isArray(value)) throw new Error('Expected list'); return value.map(decodeCollectionMissionLink);
}
export function decodeExperience(value: unknown): ExperienceDto {
  const v = record(value);
  return {
    id: string(v.id), missionId: string(v.missionId), hostId: string(v.hostId), title: string(v.title), description: nullable(v.description),
    price: number(v.price), currency: string(v.currency), defaultSlotCapacity: number(v.defaultSlotCapacity),
    status: oneOf(v.status, ['DRAFT', 'PUBLISHED', 'ARCHIVED']), createdAt: string(v.createdAt), updatedAt: string(v.updatedAt),
  };
}
export function decodeExperiences(value: unknown): ExperienceDto[] {
  if (!Array.isArray(value)) throw new Error('Expected list'); return value.map(decodeExperience);
}
export function decodeOccurrence(value: unknown): OccurrenceDto {
  const v = record(value);
  return {
    id: string(v.id), experienceId: string(v.experienceId), availabilityRuleId: nullable(v.availabilityRuleId),
    startsAt: string(v.startsAt), endsAt: string(v.endsAt), capacity: number(v.capacity), status: oneOf(v.status, ['AVAILABLE', 'FULL', 'CANCELLED', 'COMPLETED']),
    createdAt: string(v.createdAt), updatedAt: string(v.updatedAt),
  };
}
export function decodeOccurrences(value: unknown): OccurrenceDto[] {
  if (!Array.isArray(value)) throw new Error('Expected list'); return value.map(decodeOccurrence);
}
export function decodeBooking(value: unknown): BookingDto {
  const v = record(value);
  return {
    id: string(v.id), userId: string(v.userId), occurrenceId: string(v.occurrenceId), quantity: number(v.quantity),
    unitPrice: number(v.unitPrice), discountAmount: number(v.discountAmount), voucherCode: nullable(v.voucherCode), totalAmount: number(v.totalAmount),
    currency: string(v.currency), status: oneOf(v.status, ['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED']),
    bookedAt: string(v.bookedAt), createdAt: string(v.createdAt), updatedAt: string(v.updatedAt),
  };
}
export function decodeBookings(value: unknown): BookingDto[] {
  if (!Array.isArray(value)) throw new Error('Expected list'); return value.map(decodeBooking);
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
export function decodeHostWorkspace(value: unknown): HostWorkspaceDto {
  const v = record(value);
  if (!Array.isArray(v.experiences) || !Array.isArray(v.occurrences) || !Array.isArray(v.bookings)) throw new Error('Expected Host workspace');
  return { experiences: v.experiences.map(decodeExperience), occurrences: v.occurrences.map(decodeOccurrence), bookings: v.bookings.map(item => { const row = record(item); return { booking: decodeBooking(row.booking), travelerName: string(row.travelerName), missionCompleted: boolean(row.missionCompleted) }; }) };
}
export function decodeQrCode(value: unknown): QrCodeDto {
  const v = record(value); if (!Array.isArray(v.missions)) throw new Error('Expected QR missions');
  return { id: string(v.id), publicToken: string(v.publicToken), payloadUrl: string(v.payloadUrl), type: oneOf(v.type, ['LIMITED_USE', 'PERMANENT']), status: oneOf(v.status, ['ACTIVE', 'INACTIVE']), scanLimit: numberOrNull(v.scanLimit), scanCount: number(v.scanCount), expiresAt: nullable(v.expiresAt), source: oneOf(v.source, ['ADMIN', 'HOST']), createdById: string(v.createdById), experienceId: nullable(v.experienceId), missions: v.missions.map(item => { const m = record(item); return { id: string(m.id), title: string(m.title), slug: string(m.slug) }; }), createdAt: string(v.createdAt), updatedAt: string(v.updatedAt) };
}
export function decodeQrCodes(value: unknown): QrCodeDto[] { if (!Array.isArray(value)) throw new Error('Expected QR codes'); return value.map(decodeQrCode); }
