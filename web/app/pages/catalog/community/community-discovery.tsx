import Link from "next/link";
import { ArrowRight, ClipboardList, Clock, ExternalLink, Map, Mountain, Users } from "lucide-react";
import type {
  Community,
  CommunityDiscovery,
  CommunityExperienceSpotlight,
  CommunityMissionSpotlight,
  Experience,
  Host,
} from "@/lib/types";
import { routes } from "@/lib/routes";
import { Badge } from "@/app/pages/components/badge";
import { Media, Avatar } from "@/app/pages/components/media";

export function CommunityDiscoveryHero({ community }: { community: Community }) {
  return (
    <header className="mb-[120px] grid items-center gap-6 md:grid-cols-12">
      <div className="order-2 mt-8 flex flex-col gap-8 md:order-1 md:col-span-5 md:mt-0">
        <div className="flex flex-wrap gap-2">
          {community.tags.map((tag) => (
            <Badge key={tag} pill={false} className="rounded-sm bg-border-warm px-3 py-1 text-ink">
              #{tag}
            </Badge>
          ))}
        </div>
        <div>
          <h1 className="font-serif text-5xl font-semibold leading-tight tracking-tight text-forest md:text-6xl md:leading-[1.1]">
            {community.name}.
          </h1>
          <p className="mt-4 max-w-md text-lg leading-relaxed text-muted">{community.summary}</p>
        </div>
        <div className="flex gap-4 border-t border-border-warm pt-4">
          <div className="flex flex-col">
            <span className="font-serif text-3xl text-ink">{community.familyCount}</span>
            <span className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">Local Families</span>
          </div>
          <div className="mx-2 h-full w-px bg-border-warm" />
          <div className="flex flex-col">
            <span className="font-serif text-3xl text-ink">{community.activeMissions}</span>
            <span className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">Active Missions</span>
          </div>
        </div>
      </div>
      <div className="group relative order-1 h-[400px] min-h-[300px] w-full overflow-hidden rounded-lg md:order-2 md:col-span-7">
        <div className="absolute inset-0 transition-transform duration-700 group-hover:scale-105">
          <Media src={community.imageSrc} alt={community.name} className="h-full w-full" sizes="60vw" priority />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-ink/40 to-transparent" />
      </div>
    </header>
  );
}

export function CommunityLocation({ community }: { community: Community }) {
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${community.name}, ${community.province}, Vietnam`,
  )}`;

  return (
    <section className="mb-[120px] grid items-start gap-6 md:grid-cols-12">
      <div className="flex flex-col gap-6 md:col-span-4">
        <div>
          <h2 className="mb-2 font-serif text-3xl text-forest">Location</h2>
          <p className="text-base leading-relaxed text-muted">
            {community.name}, {community.region},
            <br />
            {community.province} Province, Vietnam
          </p>
        </div>
        {community.coordinates ? (
          <div>
            <span className="mb-1 block text-xs font-semibold uppercase tracking-[0.08em] text-terracotta">
              Coordinates
            </span>
            <p className="text-base font-medium text-ink">{community.coordinates}</p>
          </div>
        ) : null}
        <p className="text-sm leading-relaxed text-muted">
          {community.accessNote ?? community.locationNarrative ?? community.summary}
        </p>
        <a
          href={mapsUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-2 inline-flex w-fit items-center gap-2 rounded-sm border border-border-warm px-4 py-2 text-xs font-semibold uppercase tracking-[0.08em] text-forest hover:text-terracotta"
        >
          Open in Maps <ExternalLink size={16} />
        </a>
      </div>
      <div className="relative flex h-[400px] w-full items-center justify-center overflow-hidden rounded-lg border border-border-warm bg-cream-muted md:col-span-8">
        {community.mapEmbedSrc ? (
          <iframe
            title={`Map of ${community.name}`}
            src={community.mapEmbedSrc}
            className="h-full w-full border-0 grayscale-[30%] sepia-[10%]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        ) : (
          <div className="p-8 text-center text-sm text-muted">Orientation map for {community.name}</div>
        )}
      </div>
    </section>
  );
}

export function CommunityDiscoveryBento({
  community,
  discovery,
}: {
  community: Community;
  discovery?: CommunityDiscovery;
}) {
  if (!discovery) {
    return null;
  }

  return (
    <section className="mb-[120px]">
      <h2 className="mb-8 border-b border-border-warm pb-4 font-serif text-3xl font-semibold text-forest md:text-4xl">
        What you can discover here
      </h2>
      <div className="grid h-auto gap-6 md:h-[600px] md:grid-cols-3">
        <article className="group relative flex min-h-[400px] flex-col justify-end overflow-hidden rounded-lg md:col-span-2">
          <div className="absolute inset-0 transition-transform duration-700 group-hover:scale-105">
            <Media
              src={discovery.featured.imageSrc}
              alt={discovery.featured.title}
              className="h-full w-full"
              sizes="60vw"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/20 to-transparent" />
          <div className="relative z-10 p-8 text-cream">
            <span className="mb-4 inline-block rounded-sm border border-cream/30 px-3 py-1 text-xs font-semibold uppercase tracking-[0.08em] backdrop-blur-sm">
              {discovery.featured.tag}
            </span>
            <h3 className="mb-2 font-serif text-3xl text-cream">{discovery.featured.title}</h3>
            <p className="mb-6 max-w-lg text-base leading-relaxed text-cream/80">{discovery.featured.detail}</p>
            <Link
              href={discovery.featured.href}
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-cream hover:text-terracotta"
            >
              {discovery.featured.cta} <ArrowRight size={18} />
            </Link>
          </div>
        </article>

        <div className="flex flex-col gap-6">
          <article className="group relative flex min-h-[250px] flex-1 flex-col justify-end overflow-hidden rounded-lg bg-border-warm">
            <div className="absolute inset-0 opacity-80 mix-blend-multiply transition-transform duration-700 group-hover:scale-105">
              <Media
                src={discovery.heritage.imageSrc}
                alt={discovery.heritage.title}
                className="h-full w-full"
                sizes="33vw"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-forest/90 to-transparent" />
            <div className="relative z-10 p-6 text-cream">
              <h3 className="mb-2 font-serif text-xl text-cream">{discovery.heritage.title}</h3>
              <p className="text-sm leading-relaxed text-cream/80">{discovery.heritage.detail}</p>
            </div>
          </article>

          <article className="flex min-h-[250px] flex-1 flex-col justify-between rounded-lg border border-border-warm bg-cream-soft p-6 transition-colors hover:border-forest/30">
            <div>
              <Mountain className="mb-4 size-8 text-forest" fill="currentColor" />
              <h3 className="mb-2 font-serif text-xl text-ink">{discovery.trail.title}</h3>
              <p className="text-sm leading-relaxed text-muted">{discovery.trail.detail}</p>
            </div>
            <Link
              href={discovery.trail.href}
              className="mt-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-forest"
            >
              {discovery.trail.cta} <Map size={16} />
            </Link>
          </article>
        </div>
      </div>
      <p className="sr-only">Discoveries in {community.name}</p>
    </section>
  );
}

export function CommunityMissionsPanel({ spotlights }: { spotlights: CommunityMissionSpotlight[] }) {
  const primary = spotlights.find((item) => item.primary) ?? spotlights[0];
  const secondary = spotlights.find((item) => item !== primary);

  if (!primary) return null;

  return (
    <div className="flex flex-col md:col-span-5">
      <div className="mb-8 flex items-center gap-3">
        <ClipboardList className="text-terracotta" fill="currentColor" size={24} />
        <h2 className="font-serif text-3xl text-forest">Active Missions</h2>
      </div>
      <div className="flex flex-col gap-6">
        <article className="flex flex-col justify-between rounded-lg border border-border-warm bg-cream-muted p-6 transition-shadow hover:shadow-[0_4px_20px_-10px_rgba(22,52,34,0.1)]">
          <div>
            <div className="mb-4 flex items-start justify-between gap-3">
              {primary.seasonLabel ? (
                <Badge pill={false} className="rounded-sm bg-border-warm px-2 py-1 text-[10px] text-ink">
                  {primary.seasonLabel}
                </Badge>
              ) : (
                <span />
              )}
              {primary.spotsLabel ? (
                <span className="inline-flex items-center gap-1 text-sm text-muted">
                  <Users size={14} /> {primary.spotsLabel}
                </span>
              ) : null}
            </div>
            <h3 className="mb-2 font-serif text-lg text-ink">{primary.title}</h3>
            <p className="mb-6 text-sm leading-relaxed text-muted">{primary.summary}</p>
          </div>
          <div className="mt-auto flex gap-4">
            <Link
              href={routes.mission(primary.missionSlug)}
              className="flex-1 rounded bg-forest py-3 text-center text-xs font-semibold uppercase tracking-[0.08em] text-cream transition-colors hover:bg-forest-deep"
            >
              Join Mission
            </Link>
            <Link
              href={routes.mission(primary.missionSlug)}
              className="flex-1 rounded border border-border-warm py-3 text-center text-xs font-semibold uppercase tracking-[0.08em] text-ink transition-colors hover:bg-border-warm"
            >
              Details
            </Link>
          </div>
        </article>

        {secondary ? (
          <Link
            href={routes.mission(secondary.missionSlug)}
            className="group flex items-start gap-4 border-t border-border-warm pt-6"
          >
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded bg-border-warm">
              {secondary.imageSrc ? (
                <div className="absolute inset-0 transition-transform duration-500 group-hover:scale-110">
                  <Media src={secondary.imageSrc} alt={secondary.title} className="h-full w-full" sizes="64px" />
                </div>
              ) : null}
            </div>
            <div>
              <h4 className="text-sm font-medium text-ink transition-colors group-hover:text-forest">
                {secondary.title}
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-muted">{secondary.summary}</p>
            </div>
          </Link>
        ) : null}
      </div>
    </div>
  );
}

export function CommunityHostedExperiencePanel({
  spotlight,
  experience,
  host,
}: {
  spotlight: CommunityExperienceSpotlight;
  experience: Experience;
  host: Host;
}) {
  return (
    <div className="relative mt-8 flex flex-col justify-center overflow-hidden rounded-xl border border-border-warm bg-cream-soft p-8 md:col-span-7 md:mt-0 md:p-12">
      <div className="pointer-events-none absolute -right-20 -top-20 size-64 rounded-full bg-success-bg/20 blur-3xl" />
      <span className="mb-4 block text-xs font-semibold uppercase tracking-[0.08em] text-terracotta">
        Meet The Stewards
      </span>
      <h2 className="mb-6 font-serif text-3xl font-semibold text-forest md:text-4xl">Hosted Experiences</h2>
      <div className="flex flex-col items-center gap-6 rounded-lg border border-border-warm/50 bg-cream p-6 sm:flex-row sm:items-start">
        <Avatar src={host.avatarSrc} alt={host.name} size={96} className="shrink-0 border-2 border-border-warm" />
        <div>
          <h3 className="mb-1 font-serif text-xl text-ink">{spotlight.title}</h3>
          <p className="mb-4 text-sm leading-relaxed text-muted">{spotlight.summary}</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href={routes.checkout(experience.slug)}
              className="rounded bg-ink px-6 py-2 text-xs font-semibold uppercase tracking-[0.08em] text-cream transition-colors hover:bg-forest"
            >
              Book Experience
            </Link>
            <span className="inline-flex items-center gap-1 text-sm text-muted">
              <Clock size={16} /> {experience.durationLabel}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
