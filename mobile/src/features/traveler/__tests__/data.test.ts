import { createApiTravelerContent, createTravelerRepository } from '../data/api-repository';
import { createMockTravelerContent } from '../data/mock-content';
import { journalFixture, profileExtrasFixture } from '../data/fixtures';
import { userFixture } from '../../../fixtures/testing';

test('profile always uses the authenticated API while supplemental data declares its source', async () => {
  const me = jest.fn().mockResolvedValue(userFixture);
  const repository = createTravelerRepository({ me }, createMockTravelerContent());
  const signal = new AbortController().signal;
  expect(await repository.profile('real-token', signal)).toEqual(userFixture);
  expect(me).toHaveBeenCalledWith('real-token', signal);
  expect((await repository.journal()).source).toBe('mock');
  expect((await repository.profileExtras()).source).toBe('mock');
});

test('API failures propagate and never fall back to mock success', async () => {
  const failure = new Error('Backend unavailable');
  const source = createApiTravelerContent({ journal: async () => { throw failure; }, profileExtras: async () => profileExtrasFixture });
  await expect(source.journal()).rejects.toBe(failure);
  expect((await source.profileExtras()).source).toBe('api');
});

test('fixtures remain independent between reads and support empty content', async () => {
  const source = createMockTravelerContent();
  const first = await source.journal();
  first.data.recommendations[0].title = 'Changed';
  expect((await source.journal()).data.recommendations[0].title).toBe(journalFixture.recommendations[0].title);
  const empty = createMockTravelerContent({ journal: { weather: null, entries: [], recommendations: [] }, profileExtras: profileExtrasFixture });
  expect((await empty.journal()).data.recommendations).toEqual([]);
  const controller = new AbortController(); controller.abort();
  await expect(source.journal(controller.signal)).rejects.toThrow('Request cancelled.');
});
