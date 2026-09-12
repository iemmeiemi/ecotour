import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getMission, impactEvidence } from "@/lib/mock-data";
import { routes } from "@/lib/routes";
import { Container } from "@/app/pages/layout/container";
import { Breadcrumb } from "@/app/pages/navigation/breadcrumb";
import { MissionCompletion } from "@/app/pages/catalog/mission/mission-completion";

type Props = PageProps<"/missions/[slug]/complete">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: `Completed · ${getMission(slug)?.name ?? "Mission"}` };
}

export default async function MissionCompletePage({ params }: Props) {
  const { slug } = await params;
  const mission = getMission(slug);
  if (!mission) notFound();

  return (
    <Container as="main" className="space-y-10 py-10">
      <Breadcrumb
        items={[
          { href: routes.mission(mission.slug), label: mission.name },
          { label: "Completion" },
        ]}
      />
      <MissionCompletion mission={mission} evidence={impactEvidence} />
    </Container>
  );
}
