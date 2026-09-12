import { Quote } from "lucide-react";
import type { Mission } from "@/lib/types";
import { Badge } from "@/app/pages/components/badge";
import { Media } from "@/app/pages/components/media";
import { Container } from "@/app/pages/layout/container";

export function MissionHero({ mission }: { mission: Mission }) {
  return (
    <header className="relative flex h-[400px] min-h-[300px] w-full items-end">
      <div className="absolute inset-0">
        <Media src={mission.imageSrc} alt={mission.name} className="h-full w-full" sizes="100vw" priority />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/30 to-transparent" />
      <Container className="relative z-10 pb-8 md:pb-16">
        <Badge pill={false} className="mb-4 bg-border-warm text-forest">Mission</Badge>
        <h1 className="max-w-3xl text-balance font-serif text-4xl font-semibold leading-tight tracking-tight text-cream md:text-6xl md:leading-[1.1]">
          {mission.name}
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-border-warm">{mission.summary}</p>
      </Container>
    </header>
  );
}

export function MissionNarrative({ mission }: { mission: Mission }) {
  return (
    <section className="space-y-16">
      <div className="grid items-center gap-6 md:grid-cols-12">
        <div className="md:col-span-5 md:pr-12">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-terracotta">The Activity</p>
          <h2 className="font-serif text-3xl font-semibold text-ink md:text-4xl">More than a morning ritual.</h2>
          <p className="mt-4 text-balance text-lg leading-relaxed text-muted">{mission.narrative}</p>
          <div className="mt-8 flex flex-wrap gap-2">
            {mission.tags.map((tag) => (
              <Badge key={tag} tone="muted" className="rounded-full bg-border-warm px-3 py-1 text-sm font-medium normal-case tracking-normal text-forest">
                #{tag}
              </Badge>
            ))}
          </div>
        </div>
        <div className="relative mt-8 h-[400px] overflow-hidden rounded-lg md:col-span-7 md:mt-0">
          <Media
            src={mission.detailImageSrc ?? mission.imageSrc}
            alt={`Hands taking part in ${mission.name}`}
            className="absolute inset-0 h-full w-full"
            sizes="60vw"
          />
        </div>
      </div>

      {mission.quote ? (
        <blockquote className="mx-auto max-w-4xl text-center">
          <Quote className="mx-auto mb-4 size-12 text-terracotta opacity-50" fill="currentColor" />
          <p className="text-balance font-serif text-xl leading-snug text-forest md:text-2xl">“{mission.quote}”</p>
          {mission.quoteAttribution ? (
            <footer className="mt-8 text-sm uppercase tracking-[0.2em] text-muted">{mission.quoteAttribution}</footer>
          ) : null}
        </blockquote>
      ) : null}
    </section>
  );
}
