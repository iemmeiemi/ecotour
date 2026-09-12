import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  categories,
  coffeeStories,
  collections,
  communities,
  communityUpdates,
  missions,
  passportSummary,
} from "@/lib/mock-data";
import { routes } from "@/lib/routes";
import { stitchAssets } from "@/lib/stitch-assets";
import { Container } from "@/app/pages/layout/container";
import { Media } from "@/app/pages/components/media";
import { CategoryCard } from "@/app/pages/catalog/cards/category-card";
import { FeaturedJourneyCard } from "@/app/pages/catalog/cards/featured-journey-card";
import { HomeMissionCard } from "@/app/pages/catalog/cards/home-mission-card";

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <span className="mb-1 block text-xs font-semibold uppercase tracking-[0.08em] text-muted">{children}</span>;
}

function SectionLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.08em] text-terracotta hover:brightness-90"
    >
      {children} <ArrowRight size={16} />
    </Link>
  );
}

export function HomeView() {
  const featuredCommunity = communities[0];
  const featuredMissions = [
    missions.find((mission) => mission.slug === "harvest-coffee"),
    missions.find((mission) => mission.slug === "pottery-workshop"),
    missions.find((mission) => mission.slug === "trail-maintenance"),
  ].filter(Boolean);

  return (
    <main>
      <section className="relative flex h-[400px] w-full items-end px-5 pb-8 md:h-[500px] md:px-20">
        <div className="absolute inset-0 z-0">
          <Media
            src={stitchAssets.homeHero}
            alt="Misty green village nestled between mountains at dawn"
            className="h-full w-full"
            sizes="100vw"
            priority
          />
          <div className="absolute inset-0 z-10 bg-gradient-to-t from-ink/80 to-transparent" />
        </div>
        <Container className="relative z-20 text-cream">
          <h1 className="mb-2 max-w-3xl text-balance font-serif text-3xl font-semibold leading-tight text-cream md:text-4xl md:leading-[1.2]">
            Digitalizing Community Development Through Tourism.
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-cream-muted md:text-lg">
            Connecting curious travelers with local stewards to foster sustainable growth and authentic cultural
            exchange.
          </p>
        </Container>
      </section>

      <Container className="flex flex-col gap-20 py-20 lg:px-20">
        <section className="flex flex-col gap-8">
          <div>
            <SectionLabel>Category</SectionLabel>
            <h2 className="font-serif text-3xl text-forest md:text-4xl">What are you curious about?</h2>
          </div>
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
            {categories.map((category) => (
              <CategoryCard key={category.slug} category={category} />
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-8">
          <div className="flex items-end justify-between border-b border-border-warm pb-2">
            <div>
              <SectionLabel>Collection</SectionLabel>
              <h2 className="font-serif text-3xl text-forest md:text-4xl">Explore through a journey</h2>
            </div>
            <SectionLink href="/collections">View all</SectionLink>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <FeaturedJourneyCard collection={collections[0]} eyebrow="Featured Collection" />
            <FeaturedJourneyCard collection={collections[1]} eyebrow="Curated Journey" />
          </div>
        </section>
      </Container>

      <section className="bg-cream-muted py-20">
        <Container className="flex flex-col gap-8 lg:px-20">
          <div className="flex items-end justify-between border-b border-border-warm pb-2">
            <div>
              <SectionLabel>Category</SectionLabel>
              <h2 className="font-serif text-3xl text-forest md:text-4xl">Deep dive: Coffee</h2>
            </div>
            <SectionLink href="/categories/coffee">More Categories</SectionLink>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {coffeeStories.map((story) => (
              <article key={story.title} className="flex flex-col gap-2">
                <Media src={story.imageSrc} alt={story.title} className="aspect-video overflow-hidden rounded" />
                <h4 className="font-serif text-xl text-forest">{story.title}</h4>
                <p className="text-sm text-muted">{story.summary}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <Container className="flex flex-col gap-20 py-20 lg:px-20">
        <section className="flex flex-col gap-8">
          <div className="flex items-end justify-between border-b border-border-warm pb-2">
            <div>
              <SectionLabel>Missions</SectionLabel>
              <h2 className="font-serif text-3xl text-forest md:text-4xl">Try something different</h2>
            </div>
            <SectionLink href="/missions">All Missions</SectionLink>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {featuredMissions.map((mission) =>
              mission ? <HomeMissionCard key={mission.slug} mission={mission} /> : null,
            )}
          </div>
        </section>

        <section className="flex flex-col gap-8">
          <div className="flex items-end justify-between border-b border-border-warm pb-2">
            <div>
              <SectionLabel>Communities</SectionLabel>
              <h2 className="font-serif text-3xl text-forest md:text-4xl">Discover communities</h2>
            </div>
            <SectionLink href="/communities">All Communities</SectionLink>
          </div>
          {featuredCommunity ? (
            <div className="grid grid-cols-1 overflow-hidden rounded border border-border-warm bg-cream-soft md:grid-cols-12">
              <div className="min-h-[300px] bg-border-warm md:col-span-7">
                <Media
                  src={stitchAssets.communityAerial}
                  alt={`Aerial view of ${featuredCommunity.name}`}
                  className="h-full min-h-[300px] w-full"
                  sizes="60vw"
                />
              </div>
              <div className="flex flex-col justify-center p-8 md:col-span-5">
                <h3 className="mb-2 font-serif text-4xl text-forest">{featuredCommunity.name}</h3>
                <p className="mb-4 text-muted">
                  {featuredCommunity.province}, Vietnam
                </p>
                <div className="mb-8 grid grid-cols-2 gap-4">
                  <div className="rounded bg-cream-muted p-4">
                    <span className="mb-1 block text-xs font-semibold uppercase tracking-[0.08em] text-terracotta">
                      Current Season
                    </span>
                    <span className="font-serif text-xl text-forest">Harvest</span>
                  </div>
                  <div className="rounded bg-cream-muted p-4">
                    <span className="mb-1 block text-xs font-semibold uppercase tracking-[0.08em] text-terracotta">
                      Visitor Capacity
                    </span>
                    <span className="font-serif text-xl text-forest">Low</span>
                  </div>
                </div>
                <p className="mb-4 text-sm text-muted">
                  A tight-knit community pioneering sustainable coffee agroforestry amidst rolling hills.
                </p>
                <Link
                  href={routes.community(featuredCommunity.slug)}
                  className="inline-flex w-full items-center justify-center rounded border border-forest px-6 py-3 text-xs font-semibold uppercase tracking-[0.08em] text-forest transition-colors hover:bg-forest hover:text-cream md:w-auto"
                >
                  Explore {featuredCommunity.name}
                </Link>
              </div>
            </div>
          ) : null}
        </section>

        <section className="flex flex-col gap-8">
          <div className="flex items-end justify-between border-b border-border-warm pb-2">
            <div>
              <SectionLabel>Community Evolution</SectionLabel>
              <h2 className="font-serif text-3xl text-forest md:text-4xl">See communities grow</h2>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {communityUpdates.map((update, index) => (
              <Link
                key={update.id}
                href={routes.evolution(update.communitySlug)}
                className={`border-l-2 py-2 pl-4 transition-opacity ${
                  index === 0 ? "border-terracotta" : "border-border-warm opacity-70 hover:opacity-100"
                }`}
              >
                <span className="mb-1 block text-xs font-semibold uppercase tracking-[0.08em] text-muted">
                  {update.dateLabel}
                </span>
                <h4 className="font-serif text-lg text-forest">{update.title}</h4>
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-5 flex flex-col items-center gap-4 rounded bg-forest p-8 text-center text-cream md:p-[120px]">
          <h2 className="mb-2 font-serif text-4xl font-semibold text-cream">Your Journey Awaits</h2>
          <p className="mb-8 max-w-2xl text-success-bg">
            Track your impact, build your passport, and connect with communities globally.
          </p>
          <div className="mb-8 flex w-full max-w-3xl flex-wrap justify-center gap-8">
            {[
              { value: String(passportSummary.communitiesVisited), label: "Communities Visited" },
              { value: String(passportSummary.missionsCompleted), label: "Missions Completed" },
              { value: String(passportSummary.impactScore), label: "Impact Score" },
              { value: passportSummary.xpLabel, label: "XP Earned" },
            ].map((stat) => (
              <div key={stat.label} className="flex flex-col items-center">
                <span className="mb-1 font-serif text-4xl">{stat.value}</span>
                <span className="text-xs font-semibold uppercase tracking-[0.08em] text-success-bg">{stat.label}</span>
              </div>
            ))}
          </div>
          <Link
            href={routes.passport}
            className="rounded bg-terracotta px-8 py-4 text-xs font-semibold uppercase tracking-[0.08em] text-cream transition-colors hover:brightness-95"
          >
            View Your Passport
          </Link>
        </section>
      </Container>
    </main>
  );
}
