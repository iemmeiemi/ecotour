import type { PassportMemory, PassportSummary } from "@/lib/types";
import { Avatar, Media } from "@/app/pages/components/media";
import { XPProgress } from "@/app/pages/impact/xp-progress";
import { MapPreview } from "@/app/pages/shared/map-preview";
import { stitchAssets } from "@/lib/stitch-assets";

export function PassportHeader({ summary }: { summary: PassportSummary }) {
  return (
    <header className="grid gap-8 border-b border-border-warm pb-10 lg:grid-cols-[1fr_280px] lg:items-end">
      <div className="flex items-start gap-5">
        <Avatar src={stitchAssets.experience} alt={summary.travelerName} size={88} />
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-terracotta">Eco Passport</p>
          <h1 className="mt-2 font-serif text-4xl text-ink md:text-5xl">{summary.travelerName}</h1>
          <p className="mt-2 text-sm text-muted">
            {summary.levelLabel} · Member since {summary.memberSince}
          </p>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
            A journal of what the journey has become — not a chronological activity log. Activity History lives on
            its own page.
          </p>
        </div>
      </div>
      <XPProgress xp={summary.xp} xpToNext={summary.xpToNext} levelLabel={summary.levelLabel} />
    </header>
  );
}

export function JourneyOverview({ summary }: { summary: PassportSummary }) {
  const stats = [
    { value: summary.communitiesVisited, label: "Communities visited" },
    { value: summary.missionsCompleted, label: "Missions completed" },
    { value: summary.collectionsExplored, label: "Collections explored" },
    { value: summary.experiencesJoined, label: "Experiences joined" },
  ];
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <li key={stat.label} className="rounded-2xl border border-border-warm bg-cream-soft p-5">
          <p className="font-serif text-4xl text-forest">{stat.value}</p>
          <p className="mt-2 text-xs uppercase tracking-[0.12em] text-muted">{stat.label}</p>
        </li>
      ))}
    </ul>
  );
}

export function PassportMap() {
  return (
    <MapPreview
      title="Communities on your route"
      subtitle="Hội An · Tiên Phước · Hướng Phùng — illustrative path, not a live GPS trail."
      className="min-h-[240px]"
    />
  );
}

export function MemoryCard({ memory }: { memory: PassportMemory }) {
  return (
    <figure className="overflow-hidden rounded-2xl border border-border-warm bg-cream-soft">
      <Media src={memory.imageSrc} alt={memory.title} className="aspect-[4/3]" />
      <figcaption className="p-4">
        <p className="font-serif text-lg text-ink">{memory.title}</p>
        <p className="mt-1 text-sm text-muted">{memory.caption}</p>
        <p className="mt-2 text-xs uppercase tracking-[0.12em] text-muted">{memory.communityName}</p>
      </figcaption>
    </figure>
  );
}
