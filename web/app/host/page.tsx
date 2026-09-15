import Link from 'next/link';
import { auth } from '@/auth';
import { getHostWorkspace } from '@/lib/host-workspace';
import { money, serviceDate, serviceDay, upcomingBookings } from '@/lib/host-workspace-model';
import { BookingRow, BookingStatistics, ExperiencePhoto, QrLink, StatusBadge } from './workspace-components';

export default async function HostDashboard() {
  const workspace = await getHostWorkspace();
  const session = await auth();
  const now = new Date().toISOString();
  const upcoming = upcomingBookings(workspace, Date.parse(now));
  const todays = workspace.occurrences.filter(o => serviceDay(o.startsAt) === serviceDay(now) && o.status !== 'CANCELLED');
  const guests = workspace.bookings.filter(row => row.booking.status === 'CONFIRMED' && todays.some(o => o.id === row.booking.occurrenceId)).reduce((sum, row) => sum + row.booking.quantity, 0);
  return <main><header className="host-section host-stack"><div className="host-row"><StatusBadge status="HOST" label="Host Partner" /><span className="host-muted">{serviceDate(now)}</span></div><h1>Welcome{session?.user?.name ? `, ${session.user.name}` : ''}!</h1><p className="text-sm">{todays.length} sessions today with {guests} registered guests.</p><QrLink /></header>
    <section className="host-section host-stack"><div className="host-row"><h2>Upcoming bookings <span className="host-badge">{upcoming.length}</span></h2><Link className="host-action" href="/host/schedule">List / Calendar</Link></div>{upcoming.length ? <div className="host-grid">{upcoming.slice(0, 6).map(row => <div key={row.booking.id} className="host-stack"><p className="host-muted">{serviceDate(workspace.occurrences.find(o => o.id === row.booking.occurrenceId)!.startsAt)}</p><BookingRow row={row} workspace={workspace} /></div>)}</div> : <p className="host-muted">No upcoming bookings.</p>}<Link className="host-action" href="/host/schedule">View complete schedule &amp; bookings</Link></section>
    <section className="host-section host-stack"><div className="host-row"><h2>My Experiences</h2><Link className="host-action" href="/host/experiences">View all ({workspace.experiences.length})</Link></div><div className="host-grid">{workspace.experiences.map(e => <article className="host-card host-stack" key={e.id}><ExperiencePhoto experience={e} /><div className="host-row"><h3>{e.title}</h3><StatusBadge status={e.status} /></div><div className="host-row"><span className="text-sm">{money(e.price, e.currency)} / guest</span><Link className="host-action" href={`/host/experiences/${e.id}`}>Manage Experience</Link></div></article>)}</div>{!workspace.experiences.length && <p className="host-muted">No Experiences assigned to your account.</p>}</section><BookingStatistics workspace={workspace} now={now} /></main>;
}
