import Link from "next/link";
import { CheckCircle2, Map, Route, Sun } from "lucide-react";
import type { Mission } from "@/lib/types";
import { routes } from "@/lib/routes";

const noteIcons = {
  primary: Sun,
  accent: CheckCircle2,
  muted: Route,
} as const;

const noteColors = {
  primary: "text-success-bg",
  accent: "text-terracotta",
  muted: "text-border-warm",
} as const;

export function SelfGuidedSection({ mission }: { mission: Mission }) {
  if (!mission.supportsSelfGuided) {
    return null;
  }

  const notes = mission.selfGuidedNotes ?? [
    { title: "Timing", detail: "Follow the field window shared by the community.", tone: "primary" as const },
    { title: "Selection", detail: "Complete the Mission work with care.", tone: "accent" as const },
    { title: "Navigation", detail: "Stay on marked paths and local guidance.", tone: "muted" as const },
  ];

  return (
    <section
      id="self-guided"
      className="mt-12 scroll-mt-24 flex flex-col items-center gap-12 rounded-lg bg-forest p-8 text-cream md:flex-row md:p-12"
    >
      <div className="md:w-1/3">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-success-bg">Self-Guided Route</p>
        <h3 className="font-serif text-3xl text-cream">Exploration Guideline</h3>
        <p className="mt-4 text-base leading-relaxed text-border-warm">
          Take the scenic routes at your own rhythm. Navigate the plantations, identify coffee varietals independently,
          and support local roasteries along the way.
        </p>
        <Link
          href={routes.selfGuided(mission.slug)}
          className="mt-8 inline-flex items-center justify-center gap-2 rounded bg-cream px-8 py-4 text-xs font-semibold uppercase tracking-[0.08em] text-forest transition-colors hover:bg-border-warm"
        >
          Get the Full Trail Notes <Map size={18} />
        </Link>
      </div>
      <div className="w-full border-t border-forest-deep/40 pt-8 md:w-2/3 md:border-l md:border-t-0 md:pl-12 md:pt-0">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
          {notes.map((note) => {
            const Icon = noteIcons[note.tone];
            return (
              <div key={note.title} className="flex flex-col">
                <Icon className={`mb-4 size-8 ${noteColors[note.tone]}`} />
                <h4 className={`mb-2 text-xs font-semibold uppercase tracking-[0.08em] ${noteColors[note.tone]}`}>
                  {note.title}
                </h4>
                <p className="text-base leading-relaxed text-border-warm">{note.detail}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
