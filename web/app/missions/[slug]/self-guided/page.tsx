import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getMission, selfGuidedSteps } from "@/lib/mock-data";
import { routes } from "@/lib/routes";
import { Container, TwoColumn } from "@/app/pages/layout/container";
import { Breadcrumb } from "@/app/pages/navigation/breadcrumb";
import { Badge } from "@/app/pages/components/badge";
import { Button } from "@/app/pages/components/button";
import { ProgressBar } from "@/app/pages/components/progress";
import { Timeline, TimelineItem } from "@/app/pages/shared/timeline";
import { VerificationStatus } from "@/app/pages/impact/verification-status";
import { StickyActionPanel } from "@/app/pages/layout/sticky-action-panel";

type Props = PageProps<"/missions/[slug]/self-guided">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: `Self-guided · ${getMission(slug)?.name ?? "Mission"}` };
}

const statusTone = {
  completed: "Completed",
  "in-progress": "In progress",
  available: "Available",
  pending: "Pending verification",
} as const;

export default async function SelfGuidedMissionPage({ params }: Props) {
  const { slug } = await params;
  const mission = getMission(slug);
  if (!mission) notFound();
  if (!mission.supportsSelfGuided) notFound();

  const done = selfGuidedSteps.filter((step) => step.status === "completed").length;

  return (
    <Container as="main" className="space-y-10 py-10">
      <Breadcrumb
        items={[
          { href: "/missions", label: "Missions" },
          { href: routes.mission(mission.slug), label: mission.name },
          { label: "Self-guided" },
        ]}
      />
      <TwoColumn
        main={
          <div className="space-y-8">
            <header>
              <Badge>Self-guided Mission</Badge>
              <h1 className="mt-3 font-serif text-4xl text-ink">{mission.name}</h1>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted">
                This path does not require an Experience or a booking. Follow the field steps. Verification is
                confirmed on site — EcoTour does not prescribe GPS, QR, or any single technology.
              </p>
            </header>
            <ProgressBar value={done} max={selfGuidedSteps.length} label="Field progress" />
            <Timeline>
              {selfGuidedSteps.map((step) => (
                <TimelineItem key={step.id} eyebrow={statusTone[step.status]} title={step.title}>
                  {step.detail}
                </TimelineItem>
              ))}
            </Timeline>
          </div>
        }
        side={
          <StickyActionPanel>
            <h2 className="font-serif text-2xl text-ink">Participation</h2>
            <p className="mt-2 text-sm text-muted">
              Completing this Mission is not the same as confirming a booking. There is no checkout on this path.
            </p>
            <div className="mt-5">
              <VerificationStatus status="pending" />
            </div>
            <div className="mt-6">
              <Button href={routes.missionComplete(mission.slug)} className="w-full">
                Record completion
              </Button>
            </div>
          </StickyActionPanel>
        }
      />
    </Container>
  );
}
