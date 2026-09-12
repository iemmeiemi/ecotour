import type { Metadata } from "next";
import { collections, communities, impactEvidence, missions, passportMemories, passportSummary } from "@/lib/mock-data";
import { routes } from "@/lib/routes";
import { Container } from "@/app/pages/layout/container";
import { SectionHeader } from "@/app/pages/layout/page-header";
import { Breadcrumb } from "@/app/pages/navigation/breadcrumb";
import { HorizontalCardList } from "@/app/pages/shared/horizontal-card-list";
import { CommunityCard } from "@/app/pages/catalog/cards/community-card";
import { CollectionCard } from "@/app/pages/catalog/cards/collection-card";
import { MissionCard } from "@/app/pages/catalog/cards/mission-card";
import { ImpactEvidenceCard } from "@/app/pages/impact/impact-metric";
import { JourneyOverview, MemoryCard, PassportHeader, PassportMap } from "@/app/pages/passport/passport-journal";
import { Button } from "@/app/pages/components/button";

export const metadata: Metadata = { title: "Eco Passport" };

export default function PassportPage() {
  return (
    <Container as="main" className="space-y-14 py-10">
      <Breadcrumb items={[{ href: routes.home, label: "Discover" }, { label: "Eco Passport" }]} />
      <PassportHeader summary={passportSummary} />
      <JourneyOverview summary={passportSummary} />
      <PassportMap />
      <section>
        <SectionHeader
          title="Impact highlights"
          description="Evidence first. XP stays in the header as a separate progression layer."
        />
        <HorizontalCardList>
          {impactEvidence.map((item) => (
            <ImpactEvidenceCard key={item.id} evidence={item} />
          ))}
        </HorizontalCardList>
      </section>
      <section>
        <SectionHeader title="Communities in the journal" />
        <HorizontalCardList className="xl:grid-cols-2">
          {communities.map((community) => (
            <CommunityCard key={community.slug} community={community} variant="compact" />
          ))}
        </HorizontalCardList>
      </section>
      <section>
        <SectionHeader title="Collections explored" />
        <HorizontalCardList>
          {collections.map((collection) => (
            <CollectionCard key={collection.slug} collection={collection} />
          ))}
        </HorizontalCardList>
      </section>
      <section>
        <SectionHeader
          title="Completed Missions"
          description="Selected completed work — not the full chronological history."
        />
        <HorizontalCardList>
          {missions.slice(0, 3).map((mission) => (
            <MissionCard key={mission.slug} mission={mission} />
          ))}
        </HorizontalCardList>
      </section>
      <section>
        <SectionHeader title="Selected memories" />
        <div className="grid gap-5 md:grid-cols-3">
          {passportMemories.map((memory) => (
            <MemoryCard key={memory.id} memory={memory} />
          ))}
        </div>
      </section>
      <Button href={routes.history} variant="secondary">
        Open activity history
      </Button>
    </Container>
  );
}
