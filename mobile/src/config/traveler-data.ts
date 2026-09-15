import { createMockTravelerContent } from '../features/traveler/data/mock-content';
import { createTravelerRepository } from '../features/traveler/data/api-repository';
import type { EcoTourApi } from '../services/api/ecotour';

// Explicit composition: identity uses /me; unsupported supplemental content uses marked fixtures.
// Replace this content source with createApiTravelerContent(confirmedGateway) when contracts exist.
export const createTravelerData = (api: EcoTourApi) => createTravelerRepository(api, createMockTravelerContent());
