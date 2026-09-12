// Synthetic test fixtures only. Production screens never import this file.
import type { MissionDto, ScanDto, UserDto } from '../services/api/dto';
export const userFixture: UserDto = { id: 'test-user', email: 'traveler@example.test', displayName: 'Test traveler', role: 'TRAVELER' };
export const missionFixture: MissionDto = { id: 'c3333333-3333-4333-8333-333333333333', communityId: 'test-community', title: 'Mission kiểm thử', slug: 'test-mission', description: null, status: 'PUBLISHED', createdAt: '2026-09-01T00:00:00Z', updatedAt: '2026-09-01T00:00:00Z' };
export const scanFixture: ScanDto = { result: 'SUCCESS', qrCodeId: 'test-qr', missions: [], verificationId: null, participationId: null, participationStatus: null, verificationRecorded: false, completionChanged: false, message: 'QR accepted' };
