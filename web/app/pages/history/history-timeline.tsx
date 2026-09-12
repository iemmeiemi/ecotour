import type { HistoryEntry as HistoryEntryType } from "@/lib/types";
import { StatusBadge } from "@/app/pages/components/badge";
import { BaseCard } from "@/app/pages/components/card";
import Link from "next/link";

export function DateGroup({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h2 className="mb-4 text-xs uppercase tracking-[0.18em] text-muted">{label}</h2>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

export function HistoryEntry({ entry }: { entry: HistoryEntryType }) {
  const inner = (
    <BaseCard as="div" className="flex items-center justify-between gap-4 p-4">
      <div>
        <p className="font-serif text-xl text-ink">{entry.title}</p>
        <p className="mt-1 text-sm text-muted">{entry.location}</p>
      </div>
      <StatusBadge status={entry.status} />
    </BaseCard>
  );
  if (entry.href) {
    return (
      <Link href={entry.href} className="block">
        {inner}
      </Link>
    );
  }
  return inner;
}

export function HistoryTimeline({
  groups,
}: {
  groups: { label: string; entries: HistoryEntryType[] }[];
}) {
  return (
    <div className="space-y-10">
      {groups.map((group) => (
        <DateGroup key={group.label} label={group.label}>
          {group.entries.map((entry) => (
            <HistoryEntry key={entry.id} entry={entry} />
          ))}
        </DateGroup>
      ))}
    </div>
  );
}
