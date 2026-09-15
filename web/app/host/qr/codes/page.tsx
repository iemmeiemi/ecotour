import Link from 'next/link';
import { authedApi, type QrCodeResponse } from '@/lib/ecotour-api';
import { getHostWorkspace } from '@/lib/host-workspace';
import { serviceDate } from '@/lib/host-workspace-model';
import { HostHeading, QrLink, StatusBadge } from '../../workspace-components';
export default async function HostCodes({ searchParams }: { searchParams: Promise<{ experienceId?: string }> }) {
  const { experienceId } = await searchParams;
  const workspace = await getHostWorkspace();
  const response = await authedApi('/api/v1/qr-codes', { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error('Unable to load codes.');
  const data: QrCodeResponse[] = await response.json();
  if (!Array.isArray(data)) throw new Error('Invalid code response');
  const now = new Date().getTime();
  const codes = data.filter(qr => qr.source === 'HOST' && workspace.experiences.some(e => e.id === qr.experienceId) && (!experienceId || qr.experienceId === experienceId)).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  return <main className="host-stack"><HostHeading title="My QR codes" back="/host/qr" /><QrLink experienceId={workspace.experiences.some(e => e.id === experienceId) ? experienceId : undefined} />{!codes.length && <p>No codes created yet.</p>}<div className="host-grid">{codes.map(qr => { const status = qr.status === 'INACTIVE' ? 'INACTIVE' : qr.expiresAt && Date.parse(qr.expiresAt) <= now ? 'EXPIRED' : qr.scanLimit != null && qr.scanCount >= qr.scanLimit ? 'EXHAUSTED' : 'ACTIVE'; return <article className="host-card host-stack" key={qr.id}><h3>{workspace.experiences.find(e => e.id === qr.experienceId)?.title}</h3><StatusBadge status={status} /><p className="host-muted">Created {serviceDate(qr.createdAt)}<br />{qr.scanCount} accepted scans{qr.scanLimit != null ? ` / ${qr.scanLimit}` : ''}</p><Link className="host-action" href={`/host/qr/codes/${qr.id}`}>Open credential</Link></article>; })}</div></main>;
}
