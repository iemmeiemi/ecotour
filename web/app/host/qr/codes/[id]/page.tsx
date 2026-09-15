import { notFound } from 'next/navigation';
import { authedApi, type QrCodeResponse } from '@/lib/ecotour-api';
import { getHostWorkspace } from '@/lib/host-workspace';
import { CredentialDisplay } from '../../credential-display';
export default async function HostCredential({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const workspace = await getHostWorkspace();
  const response = await authedApi(`/api/v1/qr-codes/${encodeURIComponent(id)}`, { signal: AbortSignal.timeout(15000) });
  if (response.status === 404) notFound();
  if (!response.ok) throw new Error('Unable to load code.');
  const qr: QrCodeResponse = await response.json();
  const experience = workspace.experiences.find(e => e.id === qr.experienceId);
  if (qr.source !== 'HOST' || !experience) notFound();
  return <CredentialDisplay initial={qr} experienceTitle={experience.title} />;
}
