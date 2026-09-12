import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Clock, Flag, Sprout } from "lucide-react";
import {
  getCollection,
  getCommunity,
  missionsForCollection,
} from "@/lib/mock-data";
import { routes } from "@/lib/routes";
import { Container } from "@/app/pages/layout/container";
import { SectionHeader } from "@/app/pages/layout/page-header";
import { Breadcrumb } from "@/app/pages/navigation/breadcrumb";
import { ProgressBar } from "@/app/pages/components/progress";
import { Badge } from "@/app/pages/components/badge";
import { Media } from "@/app/pages/components/media";
import { HorizontalCardList } from "@/app/pages/shared/horizontal-card-list";
import { MetadataRow } from "@/app/pages/shared/metadata-row";
import { CommunityCard } from "@/app/pages/catalog/cards/community-card";
import { CollectionChapter } from "@/app/pages/catalog/collection/collection-chapter";
import { stitchAssets } from "@/lib/stitch-assets";

type Props = PageProps<"/collections/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const collection = getCollection(slug);
  return { title: collection?.name ?? "Collection" };
}

export default async function CollectionPage({ params }: Props) {
  const { slug } = await params;
  const collection = getCollection(slug);
  if (!collection) notFound();
  const missionItems = missionsForCollection(collection);
  const communityItems = collection.communitySlugs
    .map((communitySlug) => getCommunity(communitySlug))
    .filter((community) => Boolean(community));

  return (
    <Container as="main" className="space-y-20 py-10">
      <Breadcrumb
        items={[
          { href: routes.home, label: "Discover" },
          { href: "/collections", label: "Collections" },
          { label: collection.name },
        ]}
      />
      <header className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
        <div className="space-y-5">
          <Badge tone="forest">Featured collection</Badge>
          <h1 className="font-serif text-5xl leading-tight text-ink md:text-6xl">{collection.name}.</h1>
          <p className="max-w-xl text-lg leading-relaxed text-muted">{collection.summary}</p>
          <MetadataRow
            className="grid grid-cols-2 border-y border-border-warm py-4"
            items={[
              { icon: Clock, label: collection.durationLabel },
              { icon: Sprout, label: collection.focusLabel },
              { icon: Flag, label: `${missionItems.length} missions` },
              { icon: Flag, label: `${communityItems.length} ${communityItems.length === 1 ? "community" : "communities"}` },
            ]}
          />
          <ProgressBar value={1} max={missionItems.length || 1} label="Illustrative journey progress" />
          <p className="text-xs leading-relaxed text-muted">
            A Collection is a curated journey. Missions can appear in multiple Collections and remain anchored to their
            Communities.
          </p>
        </div>
        <div className="grid h-[420px] grid-cols-2 gap-4 md:h-[560px]">
          <Media src={collection.imageSrc} alt={collection.name} className="h-full rounded" sizes="30vw" priority />
          <div className="grid gap-4">
            <Media src={stitchAssets.missionDetail} alt="Hands sorting coffee cherries" className="h-full rounded" sizes="30vw" />
            <Media src={stitchAssets.collectionGallery} alt="Coffee beans drying on raised beds" className="h-full rounded" sizes="30vw" />
          </div>
        </div>
      </header>

      <section className="max-w-4xl rounded bg-cream-muted p-8 md:p-12">
        <p className="text-xs uppercase tracking-[0.16em] text-terracotta">The story & purpose</p>
        <h2 className="mt-3 font-serif text-3xl text-ink">A journey shaped by the people who steward the land.</h2>
        <p className="mt-5 text-base leading-relaxed text-muted">
          This curated path follows the lifecycle of coffee from misty highlands to the final cup. It invites travelers
          to understand the agricultural work, cultural knowledge, and local stewardship that make each chapter possible.
        </p>
      </section>

      <section>
        <SectionHeader title="The itinerary" description="Move through Missions at your own pace; booking is one possible path." />
        <div className="relative mt-10 space-y-12 md:space-y-20">
          <div className="absolute bottom-8 left-2 top-8 hidden w-px bg-border-warm md:block" />
          {missionItems.map((mission, index) => (
            <CollectionChapter
              key={mission.slug}
              mission={mission}
              chapter={index + 1}
              place={communityItems[index]?.name ?? "Central Highlands"}
            />
          ))}
        </div>
      </section>

      <section>
        <SectionHeader title="Communities along the way" description="Meet the residential communities in this journey." />
        <HorizontalCardList className="xl:grid-cols-2">
          {communityItems.map((community) =>
            community ? <CommunityCard key={community.slug} community={community} /> : null,
          )}
        </HorizontalCardList>
      </section>
    </Container>
  );
}
