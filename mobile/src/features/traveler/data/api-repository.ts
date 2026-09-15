import type { EcoTourApi } from '../../../services/api/ecotour';
import type { JournalContent, ProfileExtras, TravelerContentSource, TravelerRepository } from '../model';

// The gateway must map confirmed backend DTOs into these frontend models.
// Deliberately no invented journal/profile endpoints and no catch-to-mock fallback.
export function createApiTravelerContent(gateway: {
  journal(signal?: AbortSignal): Promise<JournalContent>;
  profileExtras(signal?: AbortSignal): Promise<ProfileExtras>;
}): TravelerContentSource {
  return {
    async journal(signal) { return { source: 'api', data: await gateway.journal(signal) }; },
    async profileExtras(signal) { return { source: 'api', data: await gateway.profileExtras(signal) }; },
  };
}
export function createTravelerRepository(api: Pick<EcoTourApi, 'me'>, content: TravelerContentSource): TravelerRepository {
  return { profile: (token, signal) => api.me(token, signal), journal: content.journal, profileExtras: content.profileExtras };
}
