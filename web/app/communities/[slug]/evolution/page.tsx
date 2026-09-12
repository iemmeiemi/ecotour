import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { evolutionMilestones, getCommunity, impactEvidence } from "@/lib/mock-data";
import { routes } from "@/lib/routes";
import { Container, TwoColumn } from "@/app/pages/layout/container";
import { Breadcrumb } from "@/app/pages/navigation/breadcrumb";
import { SectionHeader } from "@/app/pages/layout/page-header";
import { CommunityHero } from "@/app/pages/catalog/community/community-header";
import {
  CommunityImpactContext,
  EvolutionTimeline,
  PersonalConnection,
} from "@/app/pages/catalog/community/evolution";
import { ImpactMetric } from "@/app/pages/impact/impact-metric";
import { Button } from "@/app/pages/components/button";

type Props = PageProps<"/communities/[slug]/evolution">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: `${getCommunity(slug)?.name ?? "Community"} evolution` };
}

export default async function CommunityEvolutionPage({ params }: Props) {
  const { slug } = await params;
  const community = getCommunity(slug);
  if (!community) notFound();

  return (
    <Container as="main" className="space-y-12 py-10">
      <Breadcrumb
        items={[
          { href: routes.community(community.slug), label: community.name },
          { label: "Evolution" },
        ]}
      />
      <CommunityHero community={community} />
      <TwoColumn
        main={
          <div>
            <SectionHeader
              title="How the community has developed"
              description="A community-first record of change over time — not a social feed, not an analytics dashboard, and not a personal achievement wall."
            />
            <EvolutionTimeline milestones={evolutionMilestones} />
          </div>
        }
        side={
          <div className="space-y-5">
            <CommunityImpactContext>
              <p>
                Evolution tracks community capacity, hosts, and local initiatives. Figures on this page are
                illustrative demo content unless independently verified.
              </p>
            </CommunityImpactContext>
            <PersonalConnection>
              <p>You completed Harvest Coffee here. That is context for your relationship with the place.</p>
              <p>It is not the headline. The community’s development is.</p>
              <Button href={routes.passport} variant="ghost" size="sm" className="mt-2">
                Your passport
              </Button>
            </PersonalConnection>
            <ImpactMetric evidence={impactEvidence[0]} />
          </div>
        }
      />
    </Container>
  );
}
