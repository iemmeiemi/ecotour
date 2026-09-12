import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  communityDiscoveries,
  communityExperienceSpotlights,
  communityMissionSpotlights,
  evolutionMilestones,
  getCommunity,
  getExperience,
  getHost,
} from "@/lib/mock-data";
import { Container } from "@/app/pages/layout/container";
import {
  CommunityDiscoveryBento,
  CommunityDiscoveryHero,
  CommunityHostedExperiencePanel,
  CommunityLocation,
  CommunityMissionsPanel,
} from "@/app/pages/catalog/community/community-discovery";
import { EvolutionTimelineHorizontal } from "@/app/pages/catalog/community/evolution";

type Props = PageProps<"/communities/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: getCommunity(slug)?.name ?? "Community" };
}

export default async function CommunityDetailPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const query = await searchParams;
  const community = getCommunity(slug);
  if (!community) notFound();

  const discovery = communityDiscoveries[community.slug];
  const missionSpotlights = communityMissionSpotlights[community.slug] ?? [];
  const experienceSpotlight = communityExperienceSpotlights[community.slug];
  const selectedSlug =
    typeof query.experience === "string" ? query.experience : experienceSpotlight?.experienceSlug;
  const experience = selectedSlug ? getExperience(selectedSlug) : undefined;
  const host = experience ? getHost(experience.hostId) : undefined;

  return (
    <Container as="main" className="py-10 md:mt-12 lg:px-20">
      <CommunityDiscoveryHero community={community} />
      <CommunityLocation community={community} />
      <CommunityDiscoveryBento community={community} discovery={discovery} />

      <section className="mb-[120px] grid gap-6 md:grid-cols-12 md:gap-16">
        <CommunityMissionsPanel spotlights={missionSpotlights} />
        {experienceSpotlight && experience && host ? (
          <CommunityHostedExperiencePanel
            spotlight={experienceSpotlight}
            experience={experience}
            host={host}
          />
        ) : (
          <div className="rounded-xl border border-border-warm p-8 text-sm text-muted md:col-span-7">
            This community has Missions without a hosted Experience. Self-guided participation does not need checkout.
          </div>
        )}
      </section>

      <section className="mb-[120px]">
        <div className="mb-8 flex items-end justify-between border-b border-border-warm pb-4">
          <div>
            <h2 className="font-serif text-3xl font-semibold text-forest md:text-4xl">Community Evolution</h2>
            <p className="mt-2 text-base text-muted">The collective progress of {community.name}.</p>
          </div>
        </div>
        <EvolutionTimelineHorizontal milestones={evolutionMilestones} />
      </section>
    </Container>
  );
}
