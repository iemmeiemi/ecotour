import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import {
  categoryMissionSpotlights,
  categoryRegions,
  categoryShowcases,
  getCategory,
  getMission,
} from "@/lib/mock-data";
import { Container } from "@/app/pages/layout/container";
import { CategoryHeader } from "@/app/pages/catalog/category/category-header";
import { CategoryCollectionsBento } from "@/app/pages/catalog/category/category-collections-bento";
import { HomeMissionCard } from "@/app/pages/catalog/cards/home-mission-card";
import { CommunityRegionOrb } from "@/app/pages/catalog/cards/community-region-orb";
import { EmptyState } from "@/app/pages/components/feedback";

type Props = PageProps<"/categories/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategory(slug);
  return {
    title: category
      ? category.slug === "coffee"
        ? "Discover Coffee: From Bean to Community"
        : `${category.name} category`
      : "Category",
  };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();

  const showcase = categoryShowcases[category.slug];
  const missionSpotlights = categoryMissionSpotlights[category.slug] ?? [];
  const regions = categoryRegions[category.slug] ?? [];

  return (
    <Container as="main" className="py-8 md:py-[120px] lg:px-20">
      <CategoryHeader category={category} />

      {showcase ? (
        <div className="mb-[120px]">
          <CategoryCollectionsBento showcase={showcase} />
        </div>
      ) : null}

      <section className="mb-[120px]">
        <div className="mb-8 flex items-end justify-between border-b border-border-warm pb-4">
          <h2 className="font-serif text-3xl text-forest">Participate: Many Missions</h2>
          <Link
            href="/missions"
            className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.08em] text-muted hover:text-forest"
          >
            View All <ArrowRight size={14} />
          </Link>
        </div>
        {missionSpotlights.length ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {missionSpotlights.map((spotlight) => {
              const mission = getMission(spotlight.missionSlug);
              if (!mission) return null;
              return (
                <HomeMissionCard
                  key={spotlight.missionSlug}
                  mission={mission}
                  variant="split"
                  title={spotlight.title}
                  detail={spotlight.detail}
                  imageSrc={spotlight.imageSrc}
                  topicTag={spotlight.topicTag}
                />
              );
            })}
          </div>
        ) : (
          <EmptyState
            title="No missions in this category yet"
            description="Coffee-related Missions will appear here when curated for this discovery dimension."
          />
        )}
      </section>

      {regions.length ? (
        <section className="mb-10">
          <div className="mx-auto mb-8 max-w-2xl text-center">
            <h2 className="mb-4 font-serif text-3xl font-semibold text-forest md:text-4xl">Rooted in Place</h2>
            <p className="text-base leading-relaxed text-muted">
              Discover the unique micro-climates and cultural heritage of the communities that bring these beans to
              life.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3 lg:grid-cols-6">
            {regions.map((region) => (
              <CommunityRegionOrb key={`${region.name}-${region.place}`} region={region} />
            ))}
          </div>
        </section>
      ) : null}
    </Container>
  );
}
