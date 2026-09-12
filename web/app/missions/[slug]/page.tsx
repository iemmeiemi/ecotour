import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { experiencesForMission, getCommunity, getMission } from "@/lib/mock-data";
import { Container } from "@/app/pages/layout/container";
import { MissionHero, MissionNarrative } from "@/app/pages/catalog/mission/mission-hero";
import { CommunityContext } from "@/app/pages/catalog/mission/community-context";
import { ExperienceSelection } from "@/app/pages/catalog/mission/experience-selection";
import { SelfGuidedSection } from "@/app/pages/catalog/mission/self-guided-section";

type Props = PageProps<"/missions/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const mission = getMission(slug);
  return {
    title: mission ? `${mission.name} - EcoTour Alpha` : "Mission",
  };
}

export default async function MissionPage({ params }: Props) {
  const { slug } = await params;
  const mission = getMission(slug);
  if (!mission) notFound();
  const community = getCommunity(mission.communitySlug);
  const experiences = experiencesForMission(mission);

  return (
    <main>
      <MissionHero mission={mission} />
      <Container className="space-y-16 py-16 lg:px-20">
        <MissionNarrative mission={mission} />
        {community ? <CommunityContext community={community} /> : null}
        <div>
          <ExperienceSelection mission={mission} experiences={experiences} />
          <SelfGuidedSection mission={mission} />
        </div>
      </Container>
    </main>
  );
}
