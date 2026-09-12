import type { Metadata } from "next";
import { missions } from "@/lib/mock-data";
import { routes } from "@/lib/routes";
import { Container } from "@/app/pages/layout/container";
import { PageHeader } from "@/app/pages/layout/page-header";
import { Breadcrumb } from "@/app/pages/navigation/breadcrumb";
import { SearchBar } from "@/app/pages/shared/search-bar";
import { HorizontalCardList } from "@/app/pages/shared/horizontal-card-list";
import { MissionCard } from "@/app/pages/catalog/cards/mission-card";
import { EmptyState } from "@/app/pages/components/feedback";

export const metadata: Metadata = { title: "Missions" };

type Props = PageProps<"/missions">;

export default async function MissionsPage({ searchParams }: Props) {
  const query = await searchParams;
  const q = typeof query.q === "string" ? query.q.trim().toLowerCase() : "";
  const items = q
    ? missions.filter(
        (mission) =>
          mission.name.toLowerCase().includes(q) ||
          mission.summary.toLowerCase().includes(q) ||
          mission.tags.some((tag) => tag.toLowerCase().includes(q)),
      )
    : missions;

  return (
    <Container as="main" className="space-y-10 py-10">
      <Breadcrumb items={[{ href: routes.home, label: "Discover" }, { label: "Missions" }]} />
      <PageHeader
        eyebrow="Missions"
        title="What you do"
        description="A Mission is the activity. Experiences and bookings are optional ways to do it."
      />
      <SearchBar action="/missions" placeholder="Search missions" />
      {items.length ? (
        <HorizontalCardList>
          {items.map((mission) => (
            <MissionCard key={mission.slug} mission={mission} />
          ))}
        </HorizontalCardList>
      ) : (
        <EmptyState title="No missions match" description="Try another interest word, such as coffee." />
      )}
    </Container>
  );
}
