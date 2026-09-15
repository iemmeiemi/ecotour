import { ApiError } from '../../../services/api/errors';
import type { JournalContent, ProfileExtras, TravelerContentSource } from '../model';
import { journalFixture, profileExtrasFixture } from './fixtures';

export function createMockTravelerContent(fixtures: { journal: JournalContent; profileExtras: ProfileExtras } = {
  journal: journalFixture, profileExtras: profileExtrasFixture,
}): TravelerContentSource {
  function check(signal?: AbortSignal) { if (signal?.aborted) throw new ApiError('network', 'Request cancelled.'); }
  return {
    async journal(signal) {
      check(signal);
      return { source: 'mock', data: { ...fixtures.journal, weather: fixtures.journal.weather && { ...fixtures.journal.weather },
        entries: fixtures.journal.entries.map(entry => ({ ...entry })), recommendations: fixtures.journal.recommendations.map(journey => ({ ...journey })) } };
    },
    async profileExtras(signal) { check(signal); return { source: 'mock', data: { ...fixtures.profileExtras } }; },
  };
}
