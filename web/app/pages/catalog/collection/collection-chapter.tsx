import { ArrowRight } from "lucide-react";
import type { Mission } from "@/lib/types";
import { routes } from "@/lib/routes";
import { Badge } from "@/app/pages/components/badge";
import { Button } from "@/app/pages/components/button";
import { Media } from "@/app/pages/components/media";

export function CollectionChapter({
  mission,
  chapter,
  place,
}: {
  mission: Mission;
  chapter: number;
  place: string;
}) {
  return (
    <article className="grid gap-8 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:gap-12">
      <div className="space-y-4">
        <p className="text-xs uppercase tracking-[0.16em] text-terracotta">Chapter {String(chapter).padStart(2, "0")}</p>
        <h3 className="font-serif text-3xl text-ink">{place}</h3>
        <p className="text-base leading-relaxed text-muted">{mission.summary}</p>
        <div className="flex flex-wrap gap-2">
          {mission.tags.slice(0, 2).map((tag) => (
            <Badge key={tag} tone="muted">
              #{tag}
            </Badge>
          ))}
        </div>
      </div>
      <div className="grid overflow-hidden rounded border border-border-warm bg-cream-soft md:grid-cols-2">
        <Media src={mission.imageSrc} alt={mission.name} className="min-h-64 md:h-full" sizes="40vw" />
        <div className="flex flex-col justify-between gap-6 p-6 md:p-8">
          <div>
            <Badge>Mission</Badge>
            <h4 className="mt-3 font-serif text-2xl text-ink">{mission.name}</h4>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Take part in the work itself. The Mission remains the same whether you choose a host or self-guided
              participation.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <Button href={routes.mission(mission.slug)} size="sm">
              Open mission <ArrowRight size={15} />
            </Button>
            {mission.supportsSelfGuided ? (
              <Button href={routes.selfGuided(mission.slug)} variant="secondary" size="sm">
                Explore it yourself
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}
