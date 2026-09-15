import { experienceFixture, occurrenceFixture } from '../../../fixtures/testing';
import { canSelectSchedule, parseQuantity, scheduleDay, upcomingSchedules, validBookingSelection } from '../schedule-model';
import { createMissionContent } from '../../missions/content';
import { mapEmbedUrl, mapHtml, mapSearchUrl } from '../../../components/ui/map-model';
import { formatMoney } from '../../../components/ui/catalog';

const now = Date.parse('2026-09-15T00:00:00Z');
test('requires a published experience and its own future available occurrence', () => {
  expect(validBookingSelection(experienceFixture, occurrenceFixture, 2, now)).toBe(true);
  expect(validBookingSelection({ ...experienceFixture, status: 'ARCHIVED' }, occurrenceFixture, 2, now)).toBe(false);
  expect(validBookingSelection(experienceFixture, { ...occurrenceFixture, experienceId: 'another' }, 2, now)).toBe(false);
  for (const status of ['FULL', 'CANCELLED', 'COMPLETED'] as const) expect(canSelectSchedule({ ...occurrenceFixture, status }, 1, now)).toBe(false);
  expect(canSelectSchedule(occurrenceFixture, 7, now)).toBe(false);
  expect(canSelectSchedule(occurrenceFixture, 1.5, now)).toBe(false);
  expect(canSelectSchedule(occurrenceFixture, 1, Date.parse('2026-11-01'))).toBe(false);
});
test('retains valid direct booking quantities without applying the Tour party limit', () => {
  expect(parseQuantity('20')).toBe(20);
  expect(parseQuantity('1.5')).toBe(1);
  expect(parseQuantity('-2')).toBe(1);
  expect(parseQuantity('NaN')).toBe(1);
});
test('groups days in Vietnam time and excludes unrelated or past schedules', () => {
  expect(scheduleDay('2026-09-15T18:00:00Z')).toBe('2026-09-16');
  expect(upcomingSchedules([occurrenceFixture, { ...occurrenceFixture, experienceId: 'other' }, { ...occurrenceFixture, startsAt: '2026-09-01T00:00:00Z' }], experienceFixture.id, now)).toEqual([occurrenceFixture]);
});
test('missing records never receive another experience mock; mock-off disables enrichment', () => {
  expect(createMissionContent('mock').experience('unknown')).toBeNull();
  expect(createMissionContent('mock').experience(experienceFixture.id)).not.toBeNull();
  expect(createMissionContent('none').experience(experienceFixture.id)).toBeNull();
  expect(createMissionContent('none').mission('harvest-coffee-huong-phung')).toBeNull();
});
test('map URLs encode places and reject untrusted embed URLs', () => {
  expect(mapEmbedUrl('Hướng Phùng & Quảng Trị', 'vi')).toBeNull();
  const url = new URL(mapEmbedUrl('Hướng Phùng & Quảng Trị', 'vi', 'test-key')!);
  expect(url.searchParams.get('q')).toBe('Hướng Phùng & Quảng Trị');
  expect(url.searchParams.get('language')).toBe('vi');
  expect(mapEmbedUrl('place', 'en', undefined, 'https://evil.test/maps/embed?pb=1')).toBeNull();
  expect(mapEmbedUrl('place', 'en', undefined, 'javascript:alert(1)')).toBeNull();
  expect(mapEmbedUrl('place', 'en', undefined, 'https://www.google.com/maps/embed?pb=sample')).toContain('hl=en');
  expect(new URL(mapSearchUrl('A&B')).searchParams.get('query')).toBe('A&B');
  expect(mapHtml('https://www.google.com/maps/embed?a=1&b=2')).toContain('a=1&amp;b=2');
});

test('currency follows display language without converting the server amount', () => {
  expect(formatMoney(250000, 'VND', 'vi')).toBe(new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(250000));
  expect(formatMoney(250000, 'VND')).toBe(new Intl.NumberFormat('en-US', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(250000));
});
