import { communityMissions, publishedMissionCount, relatedCollections } from '../model';
import { createDiscoveryContent } from '../content';
import { missionFixture } from '../../../fixtures/testing';
import type { CollectionDto, CollectionMissionLinkDto } from '../../../services/api/dto';

const collection: CollectionDto = { id: 'journey-1', name: 'Journey', slug: 'vietnam-coffee-journey', description: null, status: 'PUBLISHED', createdAt: '', updatedAt: '' };
const link: CollectionMissionLinkDto = { collectionId: collection.id, missionId: missionFixture.id, missionTitle: missionFixture.title, missionSlug: missionFixture.slug, missionStatus: 'PUBLISHED', sortOrder: 0 };

test('community membership and publication determine missions, never array position', () => {
  const unrelated = { ...missionFixture, id: 'elsewhere', communityId: 'another-community' };
  const draft = { ...missionFixture, id: 'draft', status: 'DRAFT' as const };
  expect(communityMissions([unrelated, draft, missionFixture], missionFixture.communityId)).toEqual([missionFixture]);
  expect(communityMissions([missionFixture, draft, unrelated], missionFixture.communityId)).toEqual([missionFixture]);
});

test('collections require an actual published mission relationship and counts are unique', () => {
  const unlinked = { ...collection, id: 'unlinked' };
  const archived = { ...collection, id: 'archived', status: 'ARCHIVED' as const };
  const links = new Map([[collection.id, [link]], [archived.id, [link]]]);
  expect(relatedCollections([unlinked, archived, collection], links, [missionFixture])).toEqual([collection]);
  expect(relatedCollections([collection], links, [])).toEqual([]);
  expect(publishedMissionCount([link, link, { ...link, missionId: 'draft', missionStatus: 'DRAFT' }])).toBe(1);
});

test('sample content has exact slug matches and can be switched off', () => {
  const mock = createDiscoveryContent('mock');
  expect(mock.community('huong-phung')?.source).toBe('mock');
  expect(mock.community('unknown')).toBeNull();
  expect(mock.missionImage('unknown')).toBeUndefined();
  const realOnly = createDiscoveryContent('none');
  expect(realOnly.community('huong-phung')).toBeNull();
  expect(realOnly.collectionImage('vietnam-coffee-journey')).toBeUndefined();
});
