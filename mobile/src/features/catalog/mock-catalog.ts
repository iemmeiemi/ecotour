import type { ImageSourcePropType } from 'react-native';
import { discoveryAssets } from '../community/content';

export type MockSource = 'mock';
export type Spot = {
  id: string;
  name: string;
  location: string;
  summary: string;
  image: ImageSourcePropType;
  highlights: string[];
  experienceIds: string[];
  source: MockSource;
};
export type BuddyProfile = {
  id: string;
  name: string;
  role: 'Host' | 'Local Buddy';
  location: string;
  languages: string[];
  story: string;
  specialties: string[];
  source: MockSource;
};
export type ExperienceEnrichment = {
  id: string;
  image: ImageSourcePropType;
  spotId: string;
  buddyId: string;
  duration: string;
  meetingPoint: string;
  includes: string[];
  source: MockSource;
};
export type CatalogVisualMeta = {
  image: ImageSourcePropType;
  category: string;
  location: string;
  ecoXp?: number;
  tag?: string;
  source: MockSource;
};
export type CommunityVisualMeta = CatalogVisualMeta & {
  familyCount?: number;
  tourCount?: number;
  missionCount?: number;
};

const coffeeFarmImage = { uri: 'https://www.figma.com/api/mcp/asset/d361c17d-db1f-4dd7-87e7-74b09177d2fc.png' };
const coffeeRoastImage = { uri: 'https://www.figma.com/api/mcp/asset/9119821f-c440-4bb9-bbe6-b349d7b00342.png' };
const buddyImage = { uri: 'https://www.figma.com/api/mcp/asset/73558c42-8344-4fa6-9ae6-a0bc3b299e88.png' };
const coffeeJourneyImage = { uri: 'https://www.figma.com/api/mcp/asset/b2a55e60-c275-4b18-bb90-5a3d3fe8b333.png' };
const sapaTrekImage = { uri: 'https://www.figma.com/api/mcp/asset/2a2f043a-ee19-415b-9fa6-0c745f5b0f52.png' };
const missionCanopyImage = { uri: 'https://www.figma.com/api/mcp/asset/eb423259-1090-480d-9247-3849a8b29bc8.png' };
const missionCraftImage = { uri: 'https://www.figma.com/api/mcp/asset/079f7630-9c59-4bdc-bfd1-250a70f9fb4c.png' };
const communityHuongPhungImage = { uri: 'https://www.figma.com/api/mcp/asset/041ab43a-891f-4b6d-8633-33a5a66e9d5b.png' };
const communityChenVenhImage = { uri: 'https://www.figma.com/api/mcp/asset/47cec0c2-65f0-43ef-aa6e-2d9e48b6abbf.png' };
const collectionGardenImage = { uri: 'https://www.figma.com/api/mcp/asset/6ed9b138-5a38-495f-8e80-7b2c11420ef2.png' };
const collectionXaRyImage = { uri: 'https://www.figma.com/api/mcp/asset/ecdf22b9-6e64-4a56-8bf5-eac6f862264d.png' };

export const catalogMockMode = 'centralized-mobile-catalog-v1';

export const spots: Spot[] = [
  {
    id: 'spot-ms-lan-coffee-garden', name: "Ms. Lan's Coffee Garden", location: 'Huong Phung, Quang Tri',
    summary: 'A sample community garden shown in the design. Confirm visiting arrangements with the local host.',
    image: { uri: discoveryAssets.garden }, highlights: ['Coffee garden', 'Community visit'], experienceIds: ['e5555555-5555-4555-8555-555555555555'], source: 'mock',
  },
  {
    id: 'spot-huong-phung-coffee-slopes',
    name: 'Huong Phung Coffee Slopes',
    location: 'Huong Phung, Quang Tri',
    summary: 'A highland growing area where families cultivate Arabica coffee among forest buffers and misty valley farms.',
    image: coffeeFarmImage,
    highlights: ['Coffee cherry harvest', 'Agroforestry practices', 'Community-led farm walk'],
    experienceIds: ['e5555555-5555-4555-8555-555555555555'],
    source: 'mock',
  },
  {
    id: 'spot-cau-dat-roastery',
    name: 'Cau Dat Roastery Workshop',
    location: 'Cau Dat, Lam Dong',
    summary: 'A sample roasting stop used for the approved design flow until backend location and roastery APIs exist.',
    image: coffeeRoastImage,
    highlights: ['Wood-fire roasting', 'Small-batch tasting', 'Self-guided directions'],
    experienceIds: ['mock-cau-dat-roasting'],
    source: 'mock',
  },
];

export const buddies: BuddyProfile[] = [
  {
    id: 'host-lan', name: 'Ms. Lan', role: 'Host', location: 'Huong Phung, Quang Tri', languages: ['Vietnamese'],
    story: 'A sample host profile for the coffee harvest design. The public host profile contract is not available yet.',
    specialties: ['Coffee harvesting', 'Farm visits'], source: 'mock',
  },
  {
    id: 'buddy-lan',
    name: 'Ms. Lan',
    role: 'Local Buddy',
    location: 'Huong Phung, Quang Tri',
    languages: ['English', 'Vietnamese'],
    story: 'Lan helps guests understand coffee harvesting etiquette, community context, and low-impact travel behavior.',
    specialties: ['Coffee farms', 'Translation support', 'Community etiquette'],
    source: 'mock',
  },
  {
    id: 'host-khuang',
    name: 'Khuang Cooperative',
    role: 'Host',
    location: 'Huong Phung, Quang Tri',
    languages: ['Vietnamese'],
    story: 'The cooperative hosts hands-on coffee activities and keeps booking capacity aligned with farm operations.',
    specialties: ['Harvest hosting', 'Wet processing', 'Farm safety'],
    source: 'mock',
  },
];

export const experienceEnrichment: ExperienceEnrichment[] = [
  {
    id: 'e5555555-5555-4555-8555-555555555555',
    image: coffeeFarmImage,
    spotId: 'spot-huong-phung-coffee-slopes',
    buddyId: 'buddy-lan',
    duration: '2.5 hours',
    meetingPoint: 'Cooperative welcome hut',
    includes: ['Local host', 'Coffee tasting', 'Farm safety briefing'],
    source: 'mock',
  },
  {
    id: 'mock-cau-dat-roasting',
    image: coffeeRoastImage,
    spotId: 'spot-cau-dat-roastery',
    buddyId: 'host-khuang',
    duration: '90 minutes',
    meetingPoint: 'Roastery gate',
    includes: ['Roasting demo', 'Tasting notes', 'Self-guided directions'],
    source: 'mock',
  },
];

export const featuredJourneyMeta: CatalogVisualMeta[] = [
  { image: coffeeJourneyImage, category: 'Coffee', location: 'Huong Phung, Quang Tri', ecoXp: 45, tag: 'Cultural immersion', source: 'mock' },
  { image: sapaTrekImage, category: 'Nature', location: 'Sapa Highlands', ecoXp: 80, tag: 'Conservation', source: 'mock' },
];

export const missionVisualMeta: CatalogVisualMeta[] = [
  { image: missionCanopyImage, category: 'Nature', location: 'Quang Tri', ecoXp: 45, tag: 'Self-guided', source: 'mock' },
  { image: missionCraftImage, category: 'Craft', location: 'Quang Tri', ecoXp: 45, tag: '5 Experiences', source: 'mock' },
  { image: coffeeJourneyImage, category: 'Coffee', location: 'Quang Tri', ecoXp: 45, tag: '2 Experiences', source: 'mock' },
  { image: collectionGardenImage, category: 'Food', location: 'Hoi An', ecoXp: 35, tag: 'Self-guided', source: 'mock' },
];

export const collectionVisualMeta: CatalogVisualMeta[] = [
  { image: coffeeJourneyImage, category: 'Coffee', location: 'Quang Tri', tag: '1 tour | 2 missions', source: 'mock' },
  { image: communityChenVenhImage, category: 'Culture', location: 'Quang Tri', tag: '5 missions', source: 'mock' },
  { image: collectionGardenImage, category: 'Food', location: 'Hoi An', tag: '5 missions', source: 'mock' },
  { image: collectionXaRyImage, category: 'Nature', location: 'Quang Tri', tag: '5 missions', source: 'mock' },
];

export const communityVisualMeta: CommunityVisualMeta[] = [
  { image: communityHuongPhungImage, category: 'Coffee', location: 'Quang Tri', familyCount: 42, tourCount: 5, missionCount: 30, source: 'mock' },
  { image: communityChenVenhImage, category: 'Culture', location: 'Quang Tri', familyCount: 12, tourCount: 0, missionCount: 5, source: 'mock' },
  { image: collectionXaRyImage, category: 'Nature', location: 'Quang Tri', familyCount: 12, tourCount: 0, missionCount: 5, source: 'mock' },
  { image: collectionGardenImage, category: 'Food', location: 'Hoi An', familyCount: 12, tourCount: 0, missionCount: 5, source: 'mock' },
];

export function visualAt<T>(items: T[], index: number): T {
  return items[index % items.length];
}

export function findSpot(id: string) {
  return spots.find(spot => spot.id === id) ?? null;
}

export function findBuddy(id: string) {
  return buddies.find(buddy => buddy.id === id) ?? null;
}

export function enrichExperience(id: string) {
  return experienceEnrichment.find(item => item.id === id) ?? experienceEnrichment[0];
}

export function buddyImageFor(_id: string) {
  return buddyImage;
}
