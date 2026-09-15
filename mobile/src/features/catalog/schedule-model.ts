import type { ExperienceDto, OccurrenceDto } from '../../services/api/dto';

// The current Vietnam service catalog has no timezone field yet.
export const serviceTimeZone = 'Asia/Ho_Chi_Minh';
export const localeFor = (language: string) => language === 'vi' ? 'vi-VN' : 'en-GB';
export function scheduleDay(value: string) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: serviceTimeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(value));
}
export function scheduleDate(value: string, language: string) {
  return new Intl.DateTimeFormat(localeFor(language), { timeZone: serviceTimeZone, weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(value));
}
export function scheduleTime(value: string, language: string) {
  return new Intl.DateTimeFormat(localeFor(language), { timeZone: serviceTimeZone, hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(value));
}
export function upcomingSchedules(items: OccurrenceDto[], experienceId: string, now = Date.now()) {
  return items.filter(item => item.experienceId === experienceId && Date.parse(item.startsAt) > now && Date.parse(item.endsAt) > Date.parse(item.startsAt))
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
}
export function canSelectSchedule(item: OccurrenceDto | undefined | null, quantity: number, now = Date.now()) {
  return !!item && item.status === 'AVAILABLE' && Date.parse(item.startsAt) > now && Number.isInteger(quantity) && quantity >= 1 && quantity <= item.capacity;
}
export function validBookingSelection(experience: ExperienceDto, occurrence: OccurrenceDto, quantity: number, now = Date.now()) {
  return experience.status === 'PUBLISHED' && occurrence.experienceId === experience.id && canSelectSchedule(occurrence, quantity, now);
}
export function parseQuantity(value?: string) {
  const quantity = Number(value ?? 1);
  return Number.isInteger(quantity) && quantity >= 1 ? quantity : 1;
}
