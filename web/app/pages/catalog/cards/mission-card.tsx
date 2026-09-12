import Link from "next/link";
import { Clock, MapPin } from "lucide-react";
import type { Mission } from "@/lib/types";
import { getCommunity } from "@/lib/mock-data";
import { routes } from "@/lib/routes";
import { BaseCard } from "@/app/pages/components/card";
import { Badge } from "@/app/pages/components/badge";
import { Media } from "@/app/pages/components/media";
import { MetadataRow } from "@/app/pages/shared/metadata-row";
import { cn } from "@/lib/cn";

type MissionCardProps = {
  mission: Mission;
  variant?: "default" | "compact";
  href?: string;
};

export function MissionCard({ mission, variant = "default", href }: MissionCardProps) {
  const community = getCommunity(mission.communitySlug);
  const destination = href ?? routes.mission(mission.slug);

  return (
    <BaseCard className={cn(variant === "compact" && "flex")}>
      <Link href={destination} className={cn("group block", variant === "compact" && "flex w-full")}>
        <Media
          src={mission.imageSrc}
          alt={mission.name}
          className={variant === "compact" ? "h-28 w-36 shrink-0" : "aspect-[4/3]"}
        />
        <div className="space-y-2 p-4">
          <Badge>Mission</Badge>
          <h3 className="font-serif text-xl text-ink group-hover:text-forest">{mission.name}</h3>
          {variant === "default" ? (
            <p className="line-clamp-2 text-sm leading-relaxed text-muted">{mission.summary}</p>
          ) : null}
          <MetadataRow
            items={[
              { icon: MapPin, label: community?.name ?? mission.communitySlug },
              { icon: Clock, label: mission.durationLabel },
            ]}
          />
        </div>
      </Link>
    </BaseCard>
  );
}
