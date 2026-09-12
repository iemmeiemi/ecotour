import type { Metadata } from "next";
import { historyEntries } from "@/lib/mock-data";
import { routes } from "@/lib/routes";
import { Container } from "@/app/pages/layout/container";
import { PageHeader } from "@/app/pages/layout/page-header";
import { Breadcrumb } from "@/app/pages/navigation/breadcrumb";
import { FilterBar } from "@/app/pages/shared/filter-bar";
import { HistoryTimeline } from "@/app/pages/history/history-timeline";
import { EmptyState } from "@/app/pages/components/feedback";

export const metadata: Metadata = { title: "Activity History" };

type Props = PageProps<"/history">;

export default async function HistoryPage({ searchParams }: Props) {
  const query = await searchParams;
  const status = typeof query.status === "string" ? query.status : "all";
  const filtered =
    status === "all" ? historyEntries : historyEntries.filter((entry) => entry.status === status);

  const groups = Object.entries(
    filtered.reduce<Record<string, typeof filtered>>((acc, entry) => {
      acc[entry.dateLabel] = [...(acc[entry.dateLabel] ?? []), entry];
      return acc;
    }, {}),
  ).map(([label, entries]) => ({ label, entries }));

  return (
    <Container as="main" className="space-y-10 py-10">
      <Breadcrumb items={[{ href: routes.home, label: "Discover" }, { label: "History" }]} />
      <PageHeader
        eyebrow="Activity History"
        title="What did the traveler do?"
        description="A chronological log of bookings, participation, and validation. Eco Passport is the journal of what the journey has become — this page is the ledger."
      />
      <FilterBar
        activeId={status}
        options={[
          { id: "all", label: "All", href: routes.history },
          { id: "completed", label: "Completed", href: `${routes.history}?status=completed` },
          { id: "booked", label: "Booked", href: `${routes.history}?status=booked` },
          { id: "validated", label: "Validated", href: `${routes.history}?status=validated` },
        ]}
      />
      {groups.length ? (
        <HistoryTimeline groups={groups} />
      ) : (
        <EmptyState title="No matching activity" action={{ href: routes.history, label: "Clear filter" }} />
      )}
    </Container>
  );
}
