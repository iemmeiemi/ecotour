import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { demoBooking, getExperience, getHost } from "@/lib/mock-data";
import { routes } from "@/lib/routes";
import { Container } from "@/app/pages/layout/container";
import { Breadcrumb } from "@/app/pages/navigation/breadcrumb";
import { BeforeTripView } from "@/app/pages/booking/before-trip";

type Props = PageProps<"/bookings/[id]/before-trip">;

export const metadata: Metadata = { title: "Before your trip" };

export default async function BeforeTripPage({ params }: Props) {
  const { id } = await params;
  if (id !== "demo-confirmed") notFound();

  const experience = getExperience("morning-harvest-ms-lan");
  const host = experience ? getHost(experience.hostId) : undefined;
  if (!experience || !host) notFound();

  return (
    <Container as="main" className="space-y-10 py-10">
      <Breadcrumb
        items={[
          { href: routes.booking(id), label: "Booking confirmation" },
          { label: "Before your trip" },
        ]}
      />
      <BeforeTripView booking={demoBooking} experience={experience} host={host} />
    </Container>
  );
}
