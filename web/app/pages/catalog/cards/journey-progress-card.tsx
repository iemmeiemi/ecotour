import Link from "next/link";
import type { JourneyProgress } from "@/lib/types";
import { BaseCard } from "@/app/pages/components/card";
import { ProgressBar } from "@/app/pages/components/progress";

export function JourneyProgressCard({ progress }: { progress: JourneyProgress }) {
  return (
    <BaseCard>
      <Link href={progress.href} className="block p-5">
        <p className="text-xs uppercase tracking-[0.16em] text-terracotta">Continue exploring</p>
        <h3 className="mt-2 font-serif text-2xl text-ink">{progress.title}</h3>
        <p className="mt-1 text-sm text-muted">{progress.communityName}</p>
        <ProgressBar
          className="mt-4"
          value={progress.completed}
          max={progress.total}
          label={`${progress.completed} of ${progress.total} missions in this collection`}
        />
      </Link>
    </BaseCard>
  );
}
