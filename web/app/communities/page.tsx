import type { Metadata } from "next";
import { communities } from "@/lib/mock-data";
import { routes } from "@/lib/routes";
import { Container } from "@/app/pages/layout/container";
import { PageHeader } from "@/app/pages/layout/page-header";
import { Breadcrumb } from "@/app/pages/navigation/breadcrumb";
import { HorizontalCardList } from "@/app/pages/shared/horizontal-card-list";
import { CommunityCard } from "@/app/pages/catalog/cards/community-card";

export const metadata: Metadata = { title: "Communities" };

export default function CommunitiesPage() {
  return (
    <Container as="main" className="space-y-10 py-10">
      <Breadcrumb items={[{ href: routes.home, label: "Discover" }, { label: "Communities" }]} />
      <PageHeader
        eyebrow="Communities"
        title="Living places"
        description="A Community is a real residential community — not a city listing and not a Collection."
      />
      <HorizontalCardList className="xl:grid-cols-2">
        {communities.map((community) => (
          <CommunityCard key={community.slug} community={community} />
        ))}
      </HorizontalCardList>
    </Container>
  );
}
