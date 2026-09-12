import Link from "next/link";
import { Clock, Flag, Sprout } from "lucide-react";
import type { Collection } from "@/lib/types";
import { routes } from "@/lib/routes";
import { BaseCard } from "@/app/pages/components/card";
import { Badge } from "@/app/pages/components/badge";
import { Media } from "@/app/pages/components/media";
import { MetadataRow } from "@/app/pages/shared/metadata-row";
import { cn } from "@/lib/cn";

type CollectionCardProps = {
  collection: Collection;
  variant?: "default" | "featured";
  href?: string;
};

export function CollectionCard({ collection, variant = "default", href }: CollectionCardProps) {
  const destination = href ?? routes.collection(collection.slug);

  return (
    <BaseCard className={cn(variant === "featured" && "md:grid md:grid-cols-2")}>
      <Link href={destination} className={cn("group block", variant === "featured" && "contents")}>
        <Media
          src={collection.imageSrc}
          alt={collection.name}
          className={variant === "featured" ? "min-h-[220px] md:h-full" : "aspect-[16/10]"}
          priority={variant === "featured"}
        />
        <div className="space-y-3 p-5">
          <Badge tone="forest">Collection</Badge>
          <h3 className="font-serif text-2xl text-ink group-hover:text-forest">{collection.name}</h3>
          <p className="line-clamp-3 text-sm leading-relaxed text-muted">{collection.summary}</p>
          <MetadataRow
            items={[
              {
                icon: Flag,
                label: `${collection.missionSlugs.length} ${collection.missionSlugs.length === 1 ? "mission" : "missions"} curated`,
              },
              { icon: Clock, label: collection.durationLabel },
              { icon: Sprout, label: collection.focusLabel },
            ]}
          />
          <p className="text-xs text-muted">A curated journey — it does not own the Missions it lists.</p>
        </div>
      </Link>
    </BaseCard>
  );
}
