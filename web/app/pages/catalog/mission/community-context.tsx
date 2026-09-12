import Link from "next/link";
import { ArrowRight, Map as MapIcon, MapPin } from "lucide-react";
import type { Community } from "@/lib/types";
import { routes } from "@/lib/routes";
import { Media } from "@/app/pages/components/media";

export function CommunityContext({ community }: { community: Community }) {
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${community.name}, ${community.province}, Vietnam`,
  )}`;

  return (
    <section className="flex flex-col items-center gap-6 rounded-lg border border-border-warm bg-cream-muted p-8 md:flex-row md:gap-6 md:p-12">
      <div className="w-full md:w-1/2">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-muted">The Location</p>
        <h3 className="font-serif text-3xl text-ink">
          {community.name}, Vietnam
        </h3>
        <p className="mt-4 text-balance text-base leading-relaxed text-muted">
          {community.locationNarrative ?? community.summary}
        </p>
        <Link
          href={routes.community(community.slug)}
          className="mt-6 inline-flex items-center gap-2 rounded bg-forest px-6 py-3 text-xs font-semibold uppercase tracking-[0.08em] text-cream transition-opacity hover:opacity-90"
        >
          Explore Community
          <ArrowRight size={18} />
        </Link>
      </div>
      <div className="relative h-64 w-full overflow-hidden rounded-lg border border-border-warm bg-cream md:w-1/2">
        {community.mapImageSrc ? (
          <Media
            src={community.mapImageSrc}
            alt={`Editorial map of ${community.name}`}
            className="absolute inset-0 h-full opacity-90"
            sizes="40vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted">Map preview</div>
        )}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <MapPin className="size-8 text-terracotta drop-shadow-sm" fill="currentColor" />
        </div>
        <div className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-start p-4">
          <a
            href={mapsUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded border border-border-warm bg-cream/95 px-4 py-2 text-sm font-medium text-forest shadow-sm hover:bg-border-warm"
          >
            <MapIcon size={18} />
            View in map
          </a>
        </div>
      </div>
    </section>
  );
}
