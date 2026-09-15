import Link from 'next/link';
import { getHostWorkspace } from '@/lib/host-workspace';
import { money } from '@/lib/host-workspace-model';
import { ExperiencePhoto, HostHeading, StatusBadge } from '../workspace-components';
export default async function HostExperiences() { const workspace = await getHostWorkspace(); return <main><HostHeading title="My Experiences" /><div className="host-grid">{workspace.experiences.map(e => <article key={e.id} className="host-card host-stack"><ExperiencePhoto experience={e} /><h2>{e.title}</h2><StatusBadge status={e.status} /><p className="text-sm">{money(e.price, e.currency)} / guest</p><Link className="host-action" href={`/host/experiences/${e.id}`}>Manage Experience</Link></article>)}</div>{!workspace.experiences.length && <p>No Experiences assigned to your account.</p>}</main>; }
