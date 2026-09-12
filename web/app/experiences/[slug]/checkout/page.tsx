import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCommunity, getExperience, getHost, getMission } from "@/lib/mock-data";
import { routes } from "@/lib/routes";
import { Container } from "@/app/pages/layout/container";
import { CheckoutFlow } from "@/app/pages/booking/checkout-form";

type Props = PageProps<"/experiences/[slug]/checkout">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const experience = getExperience(slug);
  const host = experience ? getHost(experience.hostId) : undefined;
  const title =
    experience?.checkoutTitle ??
    (experience && host ? `${experience.name} with ${host.listingLabel ?? host.name}` : "Checkout");
  return { title: `Checkout - ${title}` };
}

export default async function CheckoutPage({ params }: Props) {
  const { slug } = await params;
  const experience = getExperience(slug);
  if (!experience) notFound();
  const host = getHost(experience.hostId);
  const mission = getMission(experience.missionSlug);
  if (!host || !mission) notFound();
  const community = getCommunity(mission.communitySlug);

  return (
    <Container as="main" className="pb-[120px] pt-4 lg:px-20">
      <CheckoutFlow
        experience={experience}
        host={host}
        mission={mission}
        confirmHref={routes.booking("demo-confirmed")}
        backHref={
          community
            ? routes.experienceDetail(community.slug, experience.slug)
            : routes.mission(mission.slug)
        }
      />
    </Container>
  );
}
