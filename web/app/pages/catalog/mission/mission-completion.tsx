import { CheckCircle2, Award, ShieldCheck } from "lucide-react";
import type { ImpactEvidence, Mission } from "@/lib/types";
import { getExperience, getHost } from "@/lib/mock-data";
import { routes } from "@/lib/routes";
import { Badge } from "@/app/pages/components/badge";
import { Button } from "@/app/pages/components/button";
import { Media, Avatar } from "@/app/pages/components/media";

export function MissionCompletion({ mission, evidence = [] }: { mission: Mission; evidence?: ImpactEvidence[] }) {
  const host = getExperience(mission.experienceSlugs[0] ?? "")
    ? getHost(getExperience(mission.experienceSlugs[0] ?? "")!.hostId)
    : undefined;
  const primaryImpact = evidence[0];

  return (
    <section className="mx-auto max-w-4xl space-y-8 text-center">
      <div className="flex flex-col items-center gap-3">
        <div className="flex size-16 items-center justify-center rounded-full bg-forest text-cream-soft">
          <CheckCircle2 size={38} />
        </div>
        <Badge tone="success">Mission completed</Badge>
        <h1 className="font-serif text-4xl text-forest md:text-5xl">Mission completed: {mission.name}.</h1>
        <p className="max-w-2xl text-lg leading-relaxed text-muted">
          Your participation has been recorded separately from booking. Impact evidence and XP remain distinct records.
        </p>
      </div>

      <div className="grid gap-5 text-left md:grid-cols-2">
        <div className="relative overflow-hidden rounded border border-border-warm bg-cream-soft p-6">
          <div className="flex items-center gap-4">
            {host ? <Avatar src={host.avatarSrc} alt={host.name} size={56} /> : <ShieldCheck className="text-terracotta" size={40} />}
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-muted">Verification</p>
              <p className="mt-1 font-serif text-xl text-ink">Participation verified</p>
              {host ? <p className="mt-1 text-sm text-muted">Verified by {host.name}.</p> : null}
            </div>
          </div>
          <ShieldCheck className="absolute -bottom-4 -right-4 size-28 text-forest opacity-5" />
        </div>
        <div className="relative overflow-hidden rounded bg-forest p-6 text-cream-soft">
          <p className="text-xs uppercase tracking-[0.16em] text-cream-soft/70">Concrete impact</p>
          <p className="mt-3 font-serif text-2xl">
            {primaryImpact?.label ?? "Impact evidence is recorded with the completed Mission."}
          </p>
          <Award className="absolute -bottom-4 -right-4 size-28 text-cream-soft opacity-10" />
        </div>
        <div className="relative aspect-[21/9] overflow-hidden rounded bg-cream-muted md:col-span-2">
          <Media src={mission.imageSrc} alt={`${mission.name} evidence`} className="absolute inset-0 h-full" sizes="100vw" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/70 to-transparent" />
          <div className="absolute bottom-5 left-6 text-left text-cream-soft">
            <p className="text-xs uppercase tracking-[0.16em] text-cream-soft/70">Evidence token</p>
            <p className="mt-1 text-sm">{mission.name} · {mission.communitySlug}</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center gap-3">
        <Button href={routes.passport} variant="accent" size="lg">
          View your Eco Passport
        </Button>
        <div className="flex w-full flex-col gap-3 md:flex-row md:justify-center">
          <Button href={routes.collection("vietnam-coffee-journey")} className="md:w-auto">
            Continue the coffee journey
          </Button>
          <Button href={routes.evolution(mission.communitySlug)} variant="secondary" className="md:w-auto">
            Explore community evolution
          </Button>
        </div>
      </div>
    </section>
  );
}
