import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getHostWorkspace } from '@/lib/host-workspace';
import { money, serviceDate, serviceTime } from '@/lib/host-workspace-model';
import { HostHeading, QrLink, StatusBadge } from '../../workspace-components';
export default async function HostBookingDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const workspace = await getHostWorkspace();
  const row = workspace.bookings.find(b => b.booking.id === id);
  if (!row) notFound();
  const booking = row.booking;
  const slot = workspace.occurrences.find(o => o.id === booking.occurrenceId)!;
  const experience = workspace.experiences.find(e => e.id === slot.experienceId)!;
  return <main><HostHeading title={`Booking #${id.slice(0, 8)}`} back="/host/schedule"><StatusBadge status={booking.status} /></HostHeading><section className="host-section host-stack"><span className="host-muted">Experience occurrence</span><Link href={`/host/experiences/${experience.id}`}><h2>{experience.title}</h2></Link><dl className="host-fields"><div><dt>Schedule</dt><dd>{serviceDate(slot.startsAt)}<br />{serviceTime(slot.startsAt)} - {serviceTime(slot.endsAt)}<p className="host-muted">Vietnam time</p></dd></div><div><dt>Group size</dt><dd>{booking.quantity} guests</dd></div><div><dt>Total</dt><dd>{money(booking.totalAmount, booking.currency)}</dd></div><div><dt>Booked on</dt><dd>{serviceDate(booking.bookedAt)}</dd></div></dl></section><section className="host-section host-stack"><h2>Booking contact</h2><div className="host-row"><h3>{row.travelerName}</h3><StatusBadge status="PRIMARY" label="Primary Traveler" /></div><p className="host-muted">Only the booking owner can verify participation. Companion identities are not recorded.</p></section><section className="host-section host-stack"><div className="host-row"><h2>Participation verification</h2><StatusBadge status={row.missionCompleted ? 'COMPLETED' : 'PENDING'} label={row.missionCompleted ? "Booker's Mission completed" : 'Not completed'} /></div><p className="text-sm">A verification code applies to this Experience. The booking owner must have a confirmed booking and continue after validation to complete the Mission.</p>{booking.status === 'CONFIRMED' && !row.missionCompleted && <QrLink experienceId={experience.id} />}<Link className="host-action" href={`/host/qr/codes?experienceId=${experience.id}`}>View Experience codes</Link></section></main>;
}
