import type { ImpactEvidence, ImpactKind } from "@/lib/types";
import { BaseCard } from "@/app/pages/components/card";
import { Badge } from "@/app/pages/components/badge";
import { IllustrativeNote } from "@/app/pages/shared/illustrative-note";

const kindLabel: Record<ImpactKind, string> = {
  economic: "Economic",
  educational: "Educational",
  cultural: "Cultural",
  environmental: "Environmental",
  social: "Social",
  capacity: "Community capacity",
};

export function ImpactMetric({ evidence }: { evidence: ImpactEvidence }) {
  return (
    <BaseCard as="div" className="p-5">
      <p className="text-xs uppercase tracking-[0.16em] text-terracotta">{kindLabel[evidence.kind]}</p>
      <p className="mt-2 font-serif text-2xl text-ink">{evidence.label}</p>
      <p className="mt-2 text-sm leading-relaxed text-muted">{evidence.detail}</p>
      {evidence.illustrative ? (
        <div className="mt-3">
          <IllustrativeNote>Demo evidence — not a verified real-world claim.</IllustrativeNote>
        </div>
      ) : null}
    </BaseCard>
  );
}

export function ImpactEvidenceCard({ evidence }: { evidence: ImpactEvidence }) {
  return (
    <BaseCard as="div" className="flex flex-col gap-3 p-5">
      <Badge tone="cream">{kindLabel[evidence.kind]} evidence</Badge>
      <h3 className="font-serif text-xl text-ink">{evidence.label}</h3>
      <p className="text-sm leading-relaxed text-muted">{evidence.detail}</p>
      <p className="text-xs text-muted">Impact is evidence, not XP. Progression points live in a separate block.</p>
      {evidence.illustrative ? (
        <IllustrativeNote>Shown for product UX validation only.</IllustrativeNote>
      ) : null}
    </BaseCard>
  );
}
