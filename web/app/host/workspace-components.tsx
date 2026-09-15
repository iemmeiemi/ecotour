'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { ArrowLeft, CalendarDays, ChevronLeft, ChevronRight, Compass, Home, QrCode, UserRound, Users } from 'lucide-react';
import { serviceDate, serviceDay, serviceTime, slotGuests, type HostBooking, type HostExperience, type HostWorkspace } from '@/lib/host-workspace-model';

export function HostNav() {
  const path = usePathname();
  return <nav className="host-nav" aria-label="Host navigation">{[
    { href: '/host', label: 'Overview', icon: Home }, { href: '/host/schedule', label: 'Schedule', icon: CalendarDays },
    { href: '/host/qr', label: 'QR codes', icon: QrCode }, { href: '/host/experiences', label: 'Experiences', icon: Compass }, { href: '/me', label: 'Profile', icon: UserRound },
  ].map(({ href, label, icon: Icon }) => <Link key={href} href={href} aria-current={path === href || href !== '/host' && path.startsWith(href + '/') ? 'page' : undefined}><Icon size={20} /><span>{label}</span></Link>)}</nav>;
}

export function HostHeading({ title, back = '/host', children }: { title: string; back?: string; children?: ReactNode }) {
  return <header className="host-header"><Link className="host-icon" href={back} aria-label="Back" title="Back"><ArrowLeft size={20} /></Link><h1 style={{ flex: 1 }}>{title}</h1>{children}</header>;
}
export function StatusBadge({ status, label }: { status: string; label?: string }) { return <span className="host-badge" data-status={status}>{label ?? status.charAt(0) + status.slice(1).toLowerCase().replaceAll('_', ' ')}</span>; }
export function QrLink({ experienceId }: { experienceId?: string }) { return <Link className="host-action primary" href={'/host/qr' + (experienceId ? `?experienceId=${experienceId}` : '')}><QrCode size={18} />Create verification code</Link>; }

export function BookingRow({ row, workspace }: { row: HostBooking; workspace: HostWorkspace }) {
  const slot = workspace.occurrences.find(o => o.id === row.booking.occurrenceId)!;
  const experience = workspace.experiences.find(e => e.id === slot.experienceId)!;
  return <article className="host-card host-stack">
    <div className="host-row"><span className="host-muted">{serviceTime(slot.startsAt)} - {serviceTime(slot.endsAt)}</span><StatusBadge status={row.booking.status} /></div>
    <h3>{experience.title}</h3>
    <div className="host-row"><div><strong className="text-sm">{row.travelerName}</strong><p className="host-muted">Booking #{row.booking.id.slice(0, 8)}</p></div><span className="host-badge"><Users size={14} />{row.booking.quantity} guests</span></div>
    {row.missionCompleted && <StatusBadge status="COMPLETED" label="Booker's Mission completed" />}
    <div className="host-row"><Link className="host-action" href={`/host/bookings/${row.booking.id}`}>Booking details</Link>{row.booking.status === 'CONFIRMED' && !row.missionCompleted && <Link className="host-action" href={`/host/qr?experienceId=${experience.id}`}><QrCode size={15} />Issue QR code</Link>}</div>
  </article>;
}

const coffeeImage = 'https://www.figma.com/api/mcp/asset/508c0563-fc6e-4dfe-82a4-c97ff4f043e5/ead22.png';
export function ExperiencePhoto({ experience }: { experience: HostExperience }) {
  const [failed, setFailed] = useState(false);
  return experience.id === 'e5555555-5555-4555-8555-555555555555' && !failed
    // This design reference is remote; availability and status never depend on it.
    // eslint-disable-next-line @next/next/no-img-element
    ? <img className="host-photo" src={coffeeImage} alt="Coffee harvesting" onError={() => setFailed(true)} />
    : <div className="host-photo flex items-center justify-center"><Compass size={32} aria-label="Experience image unavailable" /></div>;
}

export function ScheduleView({ workspace, now, experienceId }: { workspace: HostWorkspace; now: string; experienceId?: string }) {
  const [mode, setMode] = useState<'list' | 'calendar'>('list');
  const [period, setPeriod] = useState<'upcoming' | 'all'>('upcoming');
  const [month, setMonth] = useState(serviceDay(now).slice(0, 7));
  const [day, setDay] = useState(serviceDay(now));
  const slots = workspace.occurrences.filter(o => (!experienceId || o.experienceId === experienceId) && (period === 'all' || Date.parse(o.endsAt) >= Date.parse(now))).sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  const shown = mode === 'calendar' ? slots.filter(o => serviceDay(o.startsAt) === day) : slots;
  const [year, monthNumber] = month.split('-').map(Number);
  const leading = (new Date(Date.UTC(year, monthNumber - 1, 1)).getUTCDay() + 6) % 7;
  const dayCount = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  function moveMonth(offset: number) { const date = new Date(Date.UTC(year, monthNumber - 1 + offset, 1)); const next = date.toISOString().slice(0, 7); setMonth(next); setDay(next + '-01'); }
  return <div className="host-stack">
    <div className="host-row"><div className="host-toggle" aria-label="Schedule view"><button aria-pressed={mode === 'list'} onClick={() => setMode('list')}>List</button><button aria-pressed={mode === 'calendar'} onClick={() => setMode('calendar')}>Calendar</button></div><label className="host-muted">Period <select value={period} onChange={e => setPeriod(e.target.value as typeof period)} className="min-h-11 border rounded px-2"><option value="upcoming">Upcoming</option><option value="all">All dates</option></select></label></div>
    {mode === 'calendar' && <div className="host-calendar"><div className="host-row"><button className="host-icon" onClick={() => moveMonth(-1)} aria-label="Previous month" title="Previous month"><ChevronLeft size={20} /></button><h3>{new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(year, monthNumber - 1, 1)))}</h3><button className="host-icon" onClick={() => moveMonth(1)} aria-label="Next month" title="Next month"><ChevronRight size={20} /></button></div><div className="host-calendar-grid">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => <span className="host-muted" key={d}>{d}</span>)}{Array.from({ length: leading }, (_, i) => <span key={`pad-${i}`} />)}{Array.from({ length: dayCount }, (_, i) => { const date = `${month}-${String(i + 1).padStart(2, '0')}`; return <button key={date} aria-label={date} aria-pressed={day === date} data-events={slots.some(o => serviceDay(o.startsAt) === date)} onClick={() => setDay(date)}>{i + 1}</button>; })}</div></div>}
    {!shown.length && <p className="host-muted">No sessions {mode === 'calendar' ? 'on this date' : 'in this period'}.</p>}
    {shown.map(slot => { const guests = slotGuests(workspace, slot.id); const experience = workspace.experiences.find(e => e.id === slot.experienceId)!; const arrivals = workspace.bookings.filter(row => row.booking.occurrenceId === slot.id); return <section key={slot.id} className="host-section host-stack"><div className="host-row"><h3>{serviceDate(slot.startsAt)}</h3><StatusBadge status={slot.status} /></div><p className="host-muted">{serviceTime(slot.startsAt)} - {serviceTime(slot.endsAt)} (Vietnam time)</p>{!experienceId && <Link href={`/host/experiences/${experience.id}`} className="font-semibold">{experience.title}</Link>}<div><div className="host-row host-muted"><span>{guests} confirmed / {slot.capacity} capacity</span><span>{Math.max(0, slot.capacity - guests)} remaining</span></div><progress className="host-meter" max={slot.capacity || 1} value={guests} aria-label="Confirmed capacity" /></div>{arrivals.length ? <div className="host-grid">{arrivals.map(row => <BookingRow key={row.booking.id} row={row} workspace={workspace} />)}</div> : <p className="host-muted">No bookings for this session.</p>}</section>; })}
  </div>;
}

export function BookingStatistics({ workspace, now }: { workspace: HostWorkspace; now: string }) {
  const [period, setPeriod] = useState<7 | 30>(7);
  const today = serviceDay(now);
  const days = Array.from({ length: period }, (_, i) => { const date = new Date(today + 'T12:00:00+07:00'); date.setUTCDate(date.getUTCDate() - (period - 1 - i)); return serviceDay(date); });
  const counts = days.map(day => workspace.bookings.filter(row => row.booking.status === 'CONFIRMED' && serviceDay(row.booking.bookedAt) === day).length);
  const max = Math.max(1, ...counts);
  return <section className="host-section"><div className="host-row"><h2>Booking statistics</h2><div className="host-toggle"><button aria-pressed={period === 7} onClick={() => setPeriod(7)}>Week</button><button aria-pressed={period === 30} onClick={() => setPeriod(30)}>Month</button></div></div><p className="host-muted">{counts.reduce((a, b) => a + b, 0)} confirmed bookings in the last {period} days</p><div className="host-chart" role="img" aria-label={days.map((day, i) => `${day}: ${counts[i]} confirmed bookings`).join('; ')}>{counts.map((count, i) => <div className="host-chart-column" key={days[i]} title={`${days[i]}: ${count}`}><span>{period === 7 ? count : ''}</span><div className="host-chart-bar" style={{ height: Math.max(2, count / max * 85) }} /><span>{period === 7 || i % 7 === 0 ? days[i].slice(-2) : ''}</span></div>)}</div></section>;
}
