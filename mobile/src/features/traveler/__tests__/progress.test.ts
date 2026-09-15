import { collectionProgress } from '../journal-activity';
import type { CollectionMissionLinkDto, ParticipationDto } from '../../../services/api/dto';

function link(id: string, status: CollectionMissionLinkDto['missionStatus'] = 'PUBLISHED'): CollectionMissionLinkDto { return { collectionId: 'c1', missionId: id, missionTitle: id, missionSlug: id, sortOrder: 0, missionStatus: status }; }
function participation(missionId: string, status: ParticipationDto['status']): ParticipationDto { return { id: missionId, userId: 'u1', missionId, bookingId: null, participationType: 'SELF_GUIDED', status, startedAt: '2026-09-16T00:00:00Z', completedAt: status === 'COMPLETED' ? '2026-09-16T00:00:00Z' : null, createdAt: '2026-09-16T00:00:00Z', updatedAt: '2026-09-16T00:00:00Z' }; }
test('progress counts unique published missions, not repeated bookings or draft missions', () => {
  expect(collectionProgress([link('m1'), link('m1'), link('m2'), link('draft', 'DRAFT')], [participation('m1', 'COMPLETED'), participation('m1', 'COMPLETED'), participation('draft', 'COMPLETED'), participation('unrelated', 'COMPLETED')])).toEqual({ completed: 1, total: 2, percent: 50, started: true });
});
test('starting participation does not count as completing a Mission', () => {
  expect(collectionProgress([link('m1')], [participation('m1', 'STARTED')])).toEqual({ completed: 0, total: 1, percent: 0, started: true });
  expect(collectionProgress([], [])).toEqual({ completed: 0, total: 0, percent: 0, started: false });
});
