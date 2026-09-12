import Link from "next/link";
import { Flag, Users } from "lucide-react";
import type { Community } from "@/lib/types";
import { routes } from "@/lib/routes";
import { BaseCard } from "@/app/pages/components/card";
import { Badge } from "@/app/pages/components/badge";
import { Media } from "@/app/pages/components/media";
import { MetadataRow } from "@/app/pages/shared/metadata-row";

type CommunityCardProps = {
  community: Community;
  variant?: "default" | "compact";
  href?: string;
};

export function CommunityCard({ community, variant = "default", href }: CommunityCardProps) {
  const destination = href ?? routes.community(community.slug);

  return (
    <BaseCard>
      <Link href={destination} className="group block">
        <Media
          src={community.imageSrc}
          alt={community.name}
          className={variant === "compact" ? "aspect-[21/9]" : "aspect-[16/10]"}
        />
        <div className="space-y-2 p-4">
          <Badge>Community</Badge>
          <h3 className="font-serif text-2xl text-ink group-hover:text-forest">{community.name}</h3>
          <p className="text-xs uppercase tracking-[0.12em] text-muted">
            {community.region}, {community.province}
          </p>
          {variant === "default" ? (
            <p className="line-clamp-3 text-sm leading-relaxed text-muted">{community.summary}</p>
          ) : null}
          <MetadataRow
            items={[
              { icon: Users, label: `${community.familyCount} households (illustrative)` },
              { icon: Flag, label: `${community.activeMissions} active missions` },
            ]}
          />
          {community.seasonNote ? (
            <p className="text-xs text-forest">{community.seasonNote}</p>
          ) : null}
        </div>
      </Link>
    </BaseCard>
  );
}
