import { notFound } from 'next/navigation';
import { getHostWorkspace } from '@/lib/host-workspace';
import { money } from '@/lib/host-workspace-model';
import { HostHeading, ExperiencePhoto, QrLink, ScheduleView, StatusBadge } from '../../workspace-components';
export default async function HostExperienceDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const workspace = await getHostWorkspace();
  const experience = workspace.experiences.find(e => e.id === id);
  if (!experience) notFound();
  return <main><HostHeading title="Manage Experience" back="/host/experiences" /><section className="host-section host-stack"><div className="flex gap-4 items-start"><div className="host-thumb"><ExperiencePhoto experience={experience} /></div><div className="min-w-0"><StatusBadge status={experience.status} /><h2 className="mt-2">{experience.title}</h2><p className="text-sm">{money(experience.price, experience.currency)} / guest</p></div></div>{experience.description && <p className="text-sm whitespace-pre-line">{experience.description}</p>}<QrLink experienceId={id} /></section><section className="host-section host-stack"><h2>Schedule</h2><ScheduleView workspace={workspace} experienceId={id} now={new Date().toISOString()} /></section></main>;
}
