import type { CollectionDto, CollectionMissionLinkDto, MissionDto } from '../../services/api/dto';

export function communityMissions(missions: MissionDto[], communityId: string) {
  return missions.filter(mission => mission.communityId === communityId && mission.status === 'PUBLISHED');
}

export function relatedCollections(collections: CollectionDto[], links: ReadonlyMap<string, CollectionMissionLinkDto[]>, missions: MissionDto[]) {
  const missionIds = new Set(missions.map(mission => mission.id));
  return collections.filter(collection => collection.status === 'PUBLISHED' &&
    links.get(collection.id)?.some(link => link.missionStatus === 'PUBLISHED' && missionIds.has(link.missionId)));
}

export function publishedMissionCount(links: CollectionMissionLinkDto[]) {
  return new Set(links.filter(link => link.missionStatus === 'PUBLISHED').map(link => link.missionId)).size;
}
