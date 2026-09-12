import type { EvolutionMilestone } from "@/lib/types";
import { Timeline, TimelineItem } from "@/app/pages/shared/timeline";
import { Media } from "@/app/pages/components/media";
import { Badge } from "@/app/pages/components/badge";
import { IllustrativeNote } from "@/app/pages/shared/illustrative-note";
import { cn } from "@/lib/cn";

export function EvolutionMilestoneCard({ milestone }: { milestone: EvolutionMilestone }) {
  return (
    <TimelineItem eyebrow={milestone.dateLabel} title={milestone.title}>
      <p>{milestone.detail}</p>
      {milestone.verified ? <Badge className="mt-3">Verified milestone</Badge> : null}
      {milestone.imageSrc ? (
        <Media src={milestone.imageSrc} alt={milestone.title} className="mt-4 aspect-[16/9] rounded-xl" />
      ) : null}
      {milestone.illustrative ? (
        <div className="mt-3">
          <IllustrativeNote>Community development claim shown for UX validation only.</IllustrativeNote>
        </div>
      ) : null}
    </TimelineItem>
  );
}

export function EvolutionTimeline({ milestones }: { milestones: EvolutionMilestone[] }) {
  return (
    <Timeline>
      {milestones.map((milestone) => (
        <EvolutionMilestoneCard key={milestone.id} milestone={milestone} />
      ))}
    </Timeline>
  );
}

export function EvolutionTimelineHorizontal({ milestones }: { milestones: EvolutionMilestone[] }) {
  return (
    <div className="-mx-5 flex snap-x snap-mandatory gap-8 overflow-x-auto px-5 pb-8 pt-4 [scrollbar-width:none] md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden">
      {milestones.map((milestone) => (
        <article
          key={milestone.id}
          className={cn(
            "group relative flex w-72 shrink-0 snap-start flex-col",
            milestone.upcoming && "opacity-60",
          )}
        >
          <div
            className={cn(
              "absolute left-3 right-[-2rem] top-[9px] -z-10 h-px bg-border-warm group-last:bg-transparent",
              milestone.upcoming && "border-t border-dashed border-border-warm bg-transparent",
            )}
          />
          <div
            className={cn(
              "relative z-10 mb-4 flex size-5 shrink-0 items-center justify-center rounded-full border-[3px] border-cream shadow-sm",
              milestone.upcoming ? "bg-cream-muted" : "bg-forest",
            )}
          >
            {milestone.upcoming ? <span className="size-1.5 rounded-full bg-muted" /> : null}
          </div>
          <span className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-muted">
            {milestone.dateLabel}
          </span>
          <h4 className="mb-2 font-serif text-lg text-ink">{milestone.title}</h4>
          <p className="text-sm leading-relaxed text-muted">{milestone.detail}</p>
        </article>
      ))}
    </div>
  );
}

export function CommunityImpactContext({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border-warm bg-cream-soft p-6">
      <p className="text-xs uppercase tracking-[0.16em] text-terracotta">Community impact context</p>
      <div className="mt-3 space-y-2 text-sm leading-relaxed text-muted">{children}</div>
    </div>
  );
}

export function PersonalConnection({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-cream-muted p-6">
      <p className="text-xs uppercase tracking-[0.16em] text-muted">Your connection · secondary</p>
      <div className="mt-3 space-y-2 text-sm leading-relaxed text-ink">{children}</div>
    </div>
  );
}
