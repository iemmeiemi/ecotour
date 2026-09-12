import type { Metadata } from "next";
import { collections } from "@/lib/mock-data";
import { routes } from "@/lib/routes";
import { Container } from "@/app/pages/layout/container";
import { PageHeader } from "@/app/pages/layout/page-header";
import { Breadcrumb } from "@/app/pages/navigation/breadcrumb";
import { HorizontalCardList } from "@/app/pages/shared/horizontal-card-list";
import { CollectionCard } from "@/app/pages/catalog/cards/collection-card";

export const metadata: Metadata = { title: "Collections" };

export default function CollectionsPage() {
  return (
    <Container as="main" className="space-y-10 py-10">
      <Breadcrumb items={[{ href: routes.home, label: "Discover" }, { label: "Collections" }]} />
      <PageHeader
        eyebrow="Collections"
        title="Curated journeys"
        description="A Collection is a set of Missions grouped as a story. It does not own those Missions."
      />
      <HorizontalCardList>
        {collections.map((collection) => (
          <CollectionCard key={collection.slug} collection={collection} />
        ))}
      </HorizontalCardList>
    </Container>
  );
}
