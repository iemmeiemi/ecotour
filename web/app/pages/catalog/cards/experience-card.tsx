import Link from "next/link";
import { Clock, CreditCard, Users } from "lucide-react";
import type { Experience } from "@/lib/types";
import { formatVnd, getHost, getMission } from "@/lib/mock-data";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/cn";
import { BaseCard } from "@/app/pages/components/card";
import { Badge } from "@/app/pages/components/badge";
import { Button } from "@/app/pages/components/button";
import { Media } from "@/app/pages/components/media";

type ExperienceCardProps = {
  experience: Experience;
  variant?: "default" | "compact" | "booking";
  href?: string;
};

const hostAvatarTone: Record<string, string> = {
  "ms-lan": "bg-terracotta",
  "mr-long": "bg-forest",
  "mr-khuang": "bg-[#8e4d2a]",
};

export function ExperienceCard({ experience, variant = "default", href }: ExperienceCardProps) {
  const host = getHost(experience.hostId);
  const mission = getMission(experience.missionSlug);
  const destination =
    href ??
    (mission
      ? routes.experienceDetail(mission.communitySlug, experience.slug)
      : routes.checkout(experience.slug));

  if (variant === "booking") {
    return (
      <BaseCard className="flex h-full flex-col overflow-hidden rounded-lg">
        <div className="relative h-48 w-full">
          <Media src={experience.imageSrc} alt={experience.name} className="absolute inset-0 h-full" sizes="33vw" />
          {experience.isNew ? (
            <Badge tone="terracotta" pill={false} className="absolute left-2 top-2 px-2 py-0.5 text-[10px]">
              NEW
            </Badge>
          ) : null}
        </div>
        <div className="flex flex-1 flex-col p-6">
          <h3 className="font-serif text-xl text-ink">{experience.name}</h3>
          <p className="mt-2 line-clamp-2 text-base leading-relaxed text-muted">{experience.summary}</p>
          {host ? (
            <div className="mt-4 flex items-center gap-3 border-b border-border-warm pb-4">
              <div
                className={cn(
                  "flex size-8 items-center justify-center rounded-full text-[10px] font-semibold uppercase text-cream",
                  hostAvatarTone[host.id] ?? "bg-terracotta",
                )}
              >
                {host.name.charAt(0)}
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.08em] text-muted">Host</p>
                <p className="text-sm font-medium text-ink">{host.listingLabel ?? host.name}</p>
              </div>
            </div>
          ) : null}
          <div className="mt-4 grid grid-cols-2 gap-3 text-sm text-muted">
            <p className="inline-flex items-center gap-2">
              <Clock size={18} /> {experience.durationLabel}
            </p>
            <p className="inline-flex items-center gap-2">
              <Users size={18} /> Up to {experience.capacity}
            </p>
            <p className="col-span-2 inline-flex items-center gap-2">
              <CreditCard size={18} /> {formatVnd(experience.priceVnd)} / person
            </p>
          </div>
          <Button href={routes.checkout(experience.slug)} className="mt-auto w-full" size="sm">
            Book Experience
          </Button>
        </div>
      </BaseCard>
    );
  }

  return (
    <BaseCard className="flex h-full flex-col">
      <Link href={destination} className="group block h-full">
        <Media src={experience.imageSrc} alt={experience.name} className="h-48" />
        <div className="flex h-full flex-col gap-3 p-5">
          <Badge tone="terracotta">Experience</Badge>
          <h3 className="font-serif text-2xl text-ink group-hover:text-forest">{experience.name}</h3>
          {variant === "default" ? (
            <p className="line-clamp-2 text-sm leading-relaxed text-muted">{experience.summary}</p>
          ) : null}
          {host ? (
            <div className="flex items-center gap-3 border-y border-border-warm py-3">
              <div
                className={cn(
                  "flex size-9 items-center justify-center rounded-full text-sm font-semibold text-cream-soft",
                  hostAvatarTone[host.id] ?? "bg-terracotta",
                )}
              >
                {host.name.charAt(0)}
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.14em] text-muted">Host</p>
                <p className="text-sm font-medium text-ink">{host.listingLabel ?? host.name}</p>
              </div>
            </div>
          ) : null}
          <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5">
              <Clock size={14} /> {experience.durationLabel}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CreditCard size={14} /> {formatVnd(experience.priceVnd)}
            </span>
          </div>
        </div>
      </Link>
    </BaseCard>
  );
}
