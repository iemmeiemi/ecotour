import type { MissionDto } from '../../services/api/dto';
export type Mission = { id: string; title: string; description: string | null };
export const toMission = (dto: MissionDto): Mission => ({ id: dto.id, title: dto.title, description: dto.description?.trim() || null });
