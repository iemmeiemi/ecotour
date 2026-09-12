import { ProgressBar } from "@/app/pages/components/progress";

export function XPProgress({
  xp,
  xpToNext,
  levelLabel,
}: {
  xp: number;
  xpToNext: number;
  levelLabel: string;
}) {
  const currentBand = 3000;
  return (
    <div className="rounded-2xl border border-border-warm bg-cream-muted p-5">
      <p className="text-xs uppercase tracking-[0.16em] text-muted">Progression · XP</p>
      <p className="mt-2 font-serif text-2xl text-ink">{levelLabel}</p>
      <p className="mt-1 text-sm text-muted">
        {xp.toLocaleString()} XP · {xpToNext.toLocaleString()} XP to the next level
      </p>
      <ProgressBar className="mt-4" value={xp} max={currentBand} label="XP progress" />
      <p className="mt-3 text-xs text-muted">XP is a game layer. It is not impact, money, or a community score.</p>
    </div>
  );
}
