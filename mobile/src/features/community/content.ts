import { discoveryContentMode } from '../../config/discovery-content';

export type CommunityContent = {
  source: 'mock';
  imageUrl: string;
  region: string;
  people: string;
  specialty: string;
  seasons: string;
  transport: string;
  mapSearch: string;
  spotIds: string[];
};

export interface DiscoveryContentAdapter {
  community(slug: string): CommunityContent | null;
  collectionImage(slug: string): string | undefined;
  missionImage(slug: string): string | undefined;
}

// Figma fills, not frame screenshots. URLs are intentionally remote per project request.
export const discoveryAssets = {
  community: 'https://www.figma.com/api/mcp/asset/e2f6f22e-b584-4eb8-8d83-b6b98d9c6999.png',
  coffee: 'https://www.figma.com/api/mcp/asset/68d35e17-5d24-46b3-aa73-cfede3c4f127.png',
  harvest: 'https://www.figma.com/api/mcp/asset/ff230c25-8d59-4804-b994-0faa3135d701.png',
  roasting: 'https://www.figma.com/api/mcp/asset/190f3363-0bdc-48c7-8d75-8bf69b68bd4a.png',
  garden: 'https://www.figma.com/api/mcp/asset/7d630c94-a218-4b4d-b6b7-f69fbfba8adc.png',
  offline: 'https://www.figma.com/api/mcp/asset/76baeb00-3bbe-4410-a8dc-fece85963ec2.png',
};

const huongPhung: CommunityContent = {
  source: 'mock', imageUrl: discoveryAssets.community, region: 'Quang Tri',
  people: 'Bru-Van Kieu & Pa Ko', specialty: 'Specialty Arabica & Catimor',
  seasons: 'The landscape changes with the coffee growing cycle. Ask your host about seasonal activities before choosing a visit date.',
  transport: 'Plan your route through Khe Sanh and confirm the final meeting point with your host. Community locations are not experience meeting points.',
  mapSearch: 'Huong Phung, Quang Tri, Vietnam', spotIds: ['spot-ms-lan-coffee-garden'],
};

export function createDiscoveryContent(mode: 'mock' | 'none'): DiscoveryContentAdapter {
  return {
    community: slug => mode === 'mock' && slug === 'huong-phung' ? huongPhung : null,
    collectionImage: slug => mode === 'mock' && slug === 'vietnam-coffee-journey' ? discoveryAssets.coffee : undefined,
    missionImage: slug => mode === 'mock' ? ({
      'harvest-coffee-huong-phung': discoveryAssets.harvest,
      'artisanal-coffee-roasting': discoveryAssets.roasting,
    } as Record<string, string>)[slug] : undefined,
  };
}

export const discoveryContent = createDiscoveryContent(discoveryContentMode);
