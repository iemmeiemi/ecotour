import { discoveryContentMode } from '../../config/discovery-content';
import { missionContent } from '../missions/content';
import { sampleExperienceId, sampleSourceExperienceId } from './sample-booking-adapter';

export const bookingAssets = {
  experience: 'https://www.figma.com/api/mcp/asset/fe3488fe-cbf2-4737-aa2d-1398692dfa84/c978c.png',
  host: 'https://www.figma.com/api/mcp/asset/f015986f-bc0f-4dd7-8c5a-3d12741cf9aa/dbf5c.png',
};
export function bookingContent(id: string) {
  if (discoveryContentMode !== 'mock') return null;
  const content = missionContent.experience(id === sampleExperienceId ? sampleSourceExperienceId : id);
  return content ? { ...content, imageUrl: bookingAssets.experience, hostImageUrl: bookingAssets.host } : null;
}
