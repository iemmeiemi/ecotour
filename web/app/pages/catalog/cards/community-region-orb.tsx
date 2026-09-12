import Link from "next/link";
import type { CategoryRegion } from "@/lib/types";
import { Media } from "@/app/pages/components/media";

export function CommunityRegionOrb({ region }: { region: CategoryRegion }) {
  return (
    <Link href={region.href} className="group block text-center">
      <div className="relative mx-auto mb-4 aspect-square w-full max-w-[200px] overflow-hidden rounded-full border border-border-warm bg-cream-muted">
        <div className="absolute inset-0 grayscale opacity-80 transition-all duration-500 group-hover:scale-105 group-hover:grayscale-0 group-hover:opacity-100">
          <Media src={region.imageSrc} alt={region.name} className="h-full w-full" sizes="200px" />
        </div>
      </div>
      <h3 className="mb-1 font-serif text-lg text-forest">{region.name}</h3>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">{region.place}</p>
      {region.illustrative ? (
        <p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-muted/80">Illustrative region</p>
      ) : null}
    </Link>
  );
}
