import Link from "next/link";
import type { CommunityUpdate } from "@/lib/types";
import { getCommunity } from "@/lib/mock-data";
import { routes } from "@/lib/routes";
import { BaseCard } from "@/app/pages/components/card";
import { Badge } from "@/app/pages/components/badge";

export function CommunityUpdateCard({ update }: { update: CommunityUpdate }) {
  const community = getCommunity(update.communitySlug);
  return (
    <BaseCard>
      <Link href={routes.evolution(update.communitySlug)} className="block p-5">
        <Badge>Community update</Badge>
        <h3 className="mt-3 font-serif text-xl text-ink">{update.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">{update.summary}</p>
        <p className="mt-4 text-xs uppercase tracking-[0.12em] text-muted">
          {community?.name} · {update.dateLabel}
        </p>
      </Link>
    </BaseCard>
  );
}
