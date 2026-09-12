import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { BookMarked, BookOpen, CalendarDays, Clock3, Group, ReceiptText, ShieldCheck } from "lucide-react";
import { demoBooking, getExperience, getHost } from "@/lib/mock-data";
import { routes } from "@/lib/routes";
import { Container } from "@/app/pages/layout/container";
import { Media } from "@/app/pages/components/media";

type Props = PageProps<"/bookings/[id]">;

export const metadata: Metadata = { title: "Your Journey is Confirmed - EcoTour Alpha" };

export default async function BookingPage({ params }: Props) {
  const { id } = await params;
  if (id !== "demo-confirmed") notFound();
  const experience = getExperience("morning-harvest-ms-lan");
  if (!experience) notFound();
  const host = getHost(experience.hostId);
  if (!host) notFound();

  const title = experience.checkoutTitle ?? `${experience.name} with ${host.listingLabel ?? host.name}`;

  return (
    <Container as="main" className="relative flex flex-1 items-center justify-center overflow-hidden py-10 lg:px-20">
      <div className="pointer-events-none absolute -right-40 -top-40 -z-10 size-96 rounded-full bg-border-warm/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-40 -z-10 h-[500px] w-[500px] rounded-full bg-terracotta/10 blur-3xl" />

      <div className="relative z-10 grid w-full max-w-3xl grid-cols-1 overflow-hidden rounded-lg border border-border-warm bg-white shadow-sm md:grid-cols-2">
        <div className="relative h-64 min-h-[300px] md:h-full">
          <Media
            src="/images/stitch/checkout-confirm.jpg"
            alt={title}
            className="absolute inset-0 h-full w-full"
            sizes="50vw"
            priority
          />
          <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-ink/80 via-ink/20 to-transparent p-8">
            <span className="mb-4 inline-flex w-max items-center rounded-sm bg-border-warm/90 px-3 py-1 text-xs font-semibold uppercase tracking-[0.08em] text-forest">
              <ShieldCheck size={16} className="mr-2" />
              Confirmed
            </span>
            <h2 className="font-serif text-3xl leading-tight text-cream md:text-4xl">{title}</h2>
          </div>
        </div>

        <div className="flex flex-col justify-between p-8 md:p-20 md:px-10 md:py-12">
          <div>
            <h1 className="mb-2 font-serif text-3xl text-forest">Your Journey is Confirmed</h1>
            <p className="mb-8 text-base leading-relaxed text-muted">
              Thank you for supporting community-led travel. Your local host has received your request and is preparing
              for your arrival.
            </p>
            <div className="mb-8 space-y-4 border-t border-border-warm pt-4">
              <DetailRow icon={CalendarDays} label="Date" value={demoBooking.dateLabel} />
              <DetailRow icon={Clock3} label="Time" value={demoBooking.timeLabel} />
              <DetailRow icon={Group} label="Guests" value={`${demoBooking.guests} Adults`} />
              <DetailRow icon={ReceiptText} label="Booking Ref" value={demoBooking.reference} mono />
            </div>
          </div>

          <div className="mt-auto border-t border-border-warm pt-8">
            <Link
              href={routes.beforeTrip(id)}
              className="flex w-full items-center justify-center rounded bg-forest px-6 py-4 text-xs font-semibold uppercase tracking-[0.08em] text-cream transition-colors hover:bg-forest-deep"
            >
              <BookOpen size={18} className="mr-2" />
              View Before Trip Information
            </Link>
            <Link
              href={routes.passport}
              className="mt-4 flex w-full items-center justify-center rounded border border-forest px-6 py-4 text-xs font-semibold uppercase tracking-[0.08em] text-forest transition-colors hover:bg-border-warm/30"
            >
              <BookMarked size={18} className="mr-2" />
              View Your Journal
            </Link>
            <Link
              href={routes.home}
              className="mt-4 block text-center text-sm text-muted transition-colors hover:text-forest"
            >
              Return to Discover
            </Link>
          </div>
        </div>
      </div>
    </Container>
  );
}

function DetailRow({
  icon: Icon,
  label,
  value,
  mono,
}: {
  icon: typeof CalendarDays;
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-start">
      <Icon className="mr-3 mt-0.5 shrink-0 text-muted" size={20} />
      <div>
        <span className="block text-xs font-semibold uppercase tracking-[0.08em] text-muted">{label}</span>
        <span className={`text-sm font-medium text-ink ${mono ? "font-mono tracking-widest" : ""}`}>{value}</span>
      </div>
    </div>
  );
}
