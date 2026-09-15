import type { ImageSourcePropType } from 'react-native';
import type { UserDto } from '../../services/api/dto';

export type Sourced<T> = { data: T; source: 'api' | 'mock' };
// Provisional screen models, not backend DTOs. See IMPLEMENTATION.md for missing contracts.
export type Journey = {
  id: string; title: string; description: string; category: string; location: string;
  image: ImageSourcePropType | null; ecoXp: number | null; treesPledged: number | null;
};
export type JournalContent = { weather: { celsius: number; condition: string } | null; entries: { id: string; title: string }[]; recommendations: Journey[] };
export type ProfileExtras = {
  memberSince: string | null; communityLabel: string | null; completenessPercent: number | null;
  explorerLabel: string | null; activeBookings: number | null; historyLogs: number | null; passportBadges: number | null;
};
export interface TravelerContentSource {
  journal(signal?: AbortSignal): Promise<Sourced<JournalContent>>;
  profileExtras(signal?: AbortSignal): Promise<Sourced<ProfileExtras>>;
}
export interface TravelerRepository extends TravelerContentSource {
  profile(token: string, signal?: AbortSignal): Promise<UserDto>;
}
