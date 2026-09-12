import Link from "next/link";
import type { Mission } from "@/lib/types";
import { routes } from "@/lib/routes";
import { Badge } from "@/app/pages/components/badge";
import { Media } from "@/app/pages/components/media";

const discoveryCopy: Record<string, string> = {
  "harvest-coffee":
    "Join a local cooperative during the peak harvest season. Learn selective picking techniques and contribute directly to the community's seasonal labor force.",
  "pottery-workshop":
    "Spend a day with master artisans. Learn traditional throwing and glazing techniques passed down through generations.",
  "trail-maintenance":
    "Help rangers maintain crucial pathways in the national park, ensuring safe passage for both wildlife and future visitors.",
  "morning-cupping":
    "Develop your palate with a cooperative-led cupping session. Learn to identify regional notes from cacao to bright citrus.",
};

type HomeMissionCardProps = {
  mission: Mission;
  variant?: "stack" | "split";
  title?: string;
  detail?: string;
  imageSrc?: string;
  topicTag?: string;
};

export function HomeMissionCard({
  mission,
  variant = "stack",
  title,
  detail,
  imageSrc,
  topicTag,
}: HomeMissionCardProps) {
  const heading = title ?? mission.name;
  const body = detail ?? discoveryCopy[mission.slug] ?? mission.summary;
  const photo = imageSrc ?? mission.imageSrc;

  if (variant === "split") {
    return (
      <article className="flex flex-col items-start gap-4 rounded border border-border-warm bg-cream-muted p-4 md:flex-row">
        <div className="aspect-square w-full shrink-0 overflow-hidden rounded border border-border-warm md:w-1/3">
          <Media src={photo} alt={heading} className="h-full w-full" sizes="240px" />
        </div>
        <div className="flex h-full flex-1 flex-col justify-between">
          <div>
            <div className="mb-2 flex flex-wrap gap-2">
              <Badge pill={false} className="rounded bg-border-warm px-2 py-1 text-[10px] text-forest">
                Mission
              </Badge>
              {(topicTag ? [topicTag] : mission.tags.slice(0, 1)).map((tag) => (
                <Badge
                  key={tag}
                  pill={false}
                  className="rounded border border-border-warm bg-cream-soft px-2 py-1 text-[10px] text-muted"
                >
                  #{tag}
                </Badge>
              ))}
            </div>
            <h3 className="mb-2 font-serif text-xl text-forest">{heading}</h3>
            <p className="mb-4 text-sm leading-relaxed text-muted">{body}</p>
          </div>
          <div className="mt-auto flex flex-wrap gap-2">
            <Link
              href={routes.mission(mission.slug)}
              className="w-full rounded bg-forest px-4 py-2 text-center text-xs font-semibold uppercase tracking-[0.08em] text-cream transition-colors hover:bg-forest-deep sm:w-auto"
            >
              Join a local host
            </Link>
            {mission.supportsSelfGuided ? (
              <Link
                href={routes.selfGuided(mission.slug)}
                className="w-full rounded border border-border-warm px-4 py-2 text-center text-xs font-semibold uppercase tracking-[0.08em] text-forest transition-colors hover:bg-border-warm sm:w-auto"
              >
                Explore it yourself
              </Link>
            ) : null}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="flex flex-col gap-4 rounded border border-border-warm bg-cream-soft p-8">
      <div className="flex-grow">
        <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.08em] text-terracotta">
          Active Mission
        </span>
        <h3 className="mb-2 font-serif text-3xl text-forest">{heading}</h3>
        <p className="mb-4 text-base leading-relaxed text-muted">{body}</p>
        <div className="mb-8 flex flex-wrap gap-2">
          {mission.tags.slice(0, 2).map((tag) => (
            <Badge key={tag} pill={false} className="rounded bg-border-warm px-2 py-1 text-forest">
              #{tag}
            </Badge>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Link
          href={routes.mission(mission.slug)}
          className="w-full rounded bg-forest py-3 text-center text-xs font-semibold uppercase tracking-[0.08em] text-cream transition-colors hover:bg-forest-deep"
        >
          Join a local host
        </Link>
        {mission.supportsSelfGuided ? (
          <Link
            href={routes.selfGuided(mission.slug)}
            className="w-full rounded border border-border-warm bg-transparent py-3 text-center text-xs font-semibold uppercase tracking-[0.08em] text-forest transition-colors hover:bg-border-warm/50"
          >
            Explore it yourself
          </Link>
        ) : null}
      </div>
    </article>
  );
}
