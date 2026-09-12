import { CalendarCheck, Flag, Users } from "lucide-react";
import type { Community } from "@/lib/types";
import { Badge } from "@/app/pages/components/badge";
import { Media } from "@/app/pages/components/media";
import { MetadataRow } from "@/app/pages/shared/metadata-row";

export function CommunityHeader({ community }: { community: Community }) {
  return (
    <header className="space-y-4">
      <Badge>Community</Badge>
      <h1 className="font-serif text-4xl text-ink md:text-5xl">{community.name}</h1>
      <p className="text-xs uppercase tracking-[0.14em] text-muted">
        {community.region}, {community.province}
      </p>
      <p className="max-w-3xl text-base leading-relaxed text-muted">{community.summary}</p>
      <MetadataRow
        items={[
          { icon: Users, label: `${community.familyCount} households (illustrative)` },
          { icon: Flag, label: `${community.activeMissions} active missions` },
          ...(community.capacityNote
            ? [{ icon: CalendarCheck, label: community.capacityNote }]
            : []),
        ]}
      />
    </header>
  );
}

export function CommunityHero({ community }: { community: Community }) {
  return (
    <section className="overflow-hidden rounded-3xl">
      <div className="relative">
        <Media src={community.imageSrc} alt={community.name} className="min-h-[320px] md:min-h-[420px]" sizes="100vw" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/70 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-8 md:p-10">
          <p className="text-xs uppercase tracking-[0.18em] text-cream-soft/80">Community evolution</p>
          <h1 className="mt-2 font-serif text-4xl text-cream-soft md:text-5xl">{community.name}</h1>
          <p className="mt-3 max-w-2xl text-sm text-cream-soft/85">
            How this community has developed over time. Personal footprint is secondary context.
          </p>
        </div>
      </div>
    </section>
  );
}

export function LocationInformation({ community }: { community: Community }) {
  return (
    <div className="space-y-2">
      <p className="text-xs uppercase tracking-[0.16em] text-muted">Location</p>
      <p className="font-serif text-2xl text-ink">
        {community.name}, {community.province}
      </p>
      <p className="text-sm text-muted">{community.region}</p>
    </div>
  );
}
