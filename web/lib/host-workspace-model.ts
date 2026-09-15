export type HostExperience = { id: string; missionId: string; hostId: string; title: string; description: string | null; price: number; currency: string; status: string };
export type HostOccurrence = { id: string; experienceId: string; startsAt: string; endsAt: string; capacity: number; status: string };
export type HostBooking = { booking: { id: string; userId: string; occurrenceId: string; quantity: number; totalAmount: number; currency: string; status: 'CONFIRMED' | 'PENDING' | 'CANCELLED' | 'COMPLETED'; bookedAt: string }; travelerName: string; missionCompleted: boolean };
export type HostWorkspace = { experiences: HostExperience[]; occurrences: HostOccurrence[]; bookings: HostBooking[] };

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid workspace response');
  return value as Record<string, unknown>;
}
function str(value: unknown): string { if (typeof value !== 'string') throw new Error('Invalid workspace text'); return value; }
function num(value: unknown): number { if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) throw new Error('Invalid workspace number'); return value; }
function date(value: unknown): string { const text = str(value); if (!Number.isFinite(Date.parse(text))) throw new Error('Invalid workspace date'); return text; }
function rows(value: unknown): Record<string, unknown>[] { if (!Array.isArray(value)) throw new Error('Invalid workspace list'); return value.map(record); }

export function decodeWorkspace(value: unknown): HostWorkspace {
  const data = record(value);
  const experiences = rows(data.experiences).map(e => ({ id: str(e.id), missionId: str(e.missionId), hostId: str(e.hostId), title: str(e.title), description: e.description == null ? null : str(e.description), price: num(e.price), currency: str(e.currency), status: str(e.status) }));
  const occurrences = rows(data.occurrences).map(o => ({ id: str(o.id), experienceId: str(o.experienceId), startsAt: date(o.startsAt), endsAt: date(o.endsAt), capacity: num(o.capacity), status: str(o.status) }));
  const bookings = rows(data.bookings).map(row => {
    const b = record(row.booking);
    if (!['CONFIRMED', 'PENDING', 'CANCELLED', 'COMPLETED'].includes(str(b.status)) || typeof row.missionCompleted !== 'boolean') throw new Error('Invalid booking status');
    return { booking: { id: str(b.id), userId: str(b.userId), occurrenceId: str(b.occurrenceId), quantity: num(b.quantity), totalAmount: num(b.totalAmount), currency: str(b.currency), status: b.status as HostBooking['booking']['status'], bookedAt: date(b.bookedAt) }, travelerName: str(row.travelerName), missionCompleted: row.missionCompleted };
  });
  if (occurrences.some(o => !experiences.some(e => e.id === o.experienceId)) || bookings.some(b => !occurrences.some(o => o.id === b.booking.occurrenceId))) throw new Error('Incomplete workspace relationships');
  return { experiences, occurrences, bookings };
}

export const serviceTimezone = 'Asia/Ho_Chi_Minh';
export function serviceDay(value: string | Date): string { return new Intl.DateTimeFormat('en-CA', { timeZone: serviceTimezone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(value)); }
export function serviceDate(value: string | Date): string { return new Intl.DateTimeFormat('en-GB', { timeZone: serviceTimezone, weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value)); }
export function serviceTime(value: string): string { return new Intl.DateTimeFormat('en-GB', { timeZone: serviceTimezone, hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(value)); }
export function money(value: number, currency: string): string { return new Intl.NumberFormat('en-GB', { style: 'currency', currency }).format(value); }
export function slotGuests(workspace: HostWorkspace, occurrenceId: string): number { return workspace.bookings.filter(row => row.booking.occurrenceId === occurrenceId && row.booking.status === 'CONFIRMED').reduce((sum, row) => sum + row.booking.quantity, 0); }
export function upcomingBookings(workspace: HostWorkspace, now: number): HostBooking[] {
  return workspace.bookings.filter(row => ['CONFIRMED', 'PENDING'].includes(row.booking.status) && workspace.occurrences.some(o => o.id === row.booking.occurrenceId && o.status !== 'CANCELLED' && Date.parse(o.endsAt) >= now)).sort((a, b) => Date.parse(workspace.occurrences.find(o => o.id === a.booking.occurrenceId)!.startsAt) - Date.parse(workspace.occurrences.find(o => o.id === b.booking.occurrenceId)!.startsAt));
}
