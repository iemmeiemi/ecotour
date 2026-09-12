import { CalendarDays, CheckSquare, Clock3, MapPin, UserRound } from "lucide-react";
import type { BookingSnapshot, Experience, Host } from "@/lib/types";
import { routes } from "@/lib/routes";
import { BaseCard } from "@/app/pages/components/card";
import { Button } from "@/app/pages/components/button";
import { MapPreview } from "@/app/pages/shared/map-preview";
import { HostSummary } from "@/app/pages/catalog/experience/experience-summary";

export function BeforeTripView({
  booking,
  experience,
  host,
}: {
  booking: BookingSnapshot;
  experience: Experience;
  host: Host;
}) {
  return (
    <div className="space-y-12">
      <header className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-terracotta">Confirmed trip</p>
          <h1 className="mt-3 max-w-3xl font-serif text-4xl leading-tight text-forest md:text-5xl">
            Everything you need before your journey.
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">
            Review your host details, packing list, meeting point, and the first day of your Experience.
          </p>
          <Button href={routes.passport} className="mt-6">
            Go to journal
          </Button>
        </div>
        <BaseCard className="space-y-4 p-5">
          <Info icon={CalendarDays} label="Date" value={booking.dateLabel} />
          <Info icon={UserRound} label="Guests" value={`${booking.guests} adults`} />
          <Info icon={Clock3} label="Duration" value={experience.durationLabel} />
        </BaseCard>
      </header>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-12">
        <BaseCard className="space-y-5 p-6 lg:col-span-4">
          <SectionTitle icon={UserRound} title="Your host" />
          <HostSummary host={host} />
          <p className="text-sm leading-relaxed text-muted">{host.bio}</p>
        </BaseCard>

        <BaseCard className="overflow-hidden p-0 lg:col-span-8">
          <div className="grid md:grid-cols-2">
            <div className="flex flex-col justify-between gap-6 p-6">
              <div>
                <SectionTitle icon={MapPin} title="Meeting point" />
                <h3 className="mt-6 font-serif text-2xl text-ink">{experience.meetingPoint}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Arrive before the start time so your host can begin the Experience with the group.
                </p>
                <div className="mt-5 border border-border-warm bg-cream p-4">
                  <p className="text-xs uppercase tracking-[0.14em] text-muted">Arrival time</p>
                  <p className="mt-1 font-medium text-ink">{booking.timeLabel.split("–")[0]}</p>
                </div>
              </div>
              <Button href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(experience.meetingPoint)}`}>
                Open directions
              </Button>
            </div>
            <MapPreview title={experience.meetingPoint} subtitle="Orientation map for your hosted Experience." className="min-h-64 rounded-none border-0" />
          </div>
        </BaseCard>

        <BaseCard className="p-6 lg:col-span-6">
          <SectionTitle icon={CheckSquare} title="Preparation checklist" />
          <p className="mt-4 text-sm leading-relaxed text-muted">
            A few practical items will make your time in the highlands more comfortable.
          </p>
          <ul className="mt-6 space-y-3">
            {experience.checklist.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm text-muted">
                <CheckSquare size={18} className="mt-0.5 shrink-0 text-terracotta" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </BaseCard>

        <BaseCard className="p-6 lg:col-span-6">
          <SectionTitle icon={Clock3} title="Experience overview" />
          <div className="relative mt-6 space-y-6 border-l border-border-warm pl-6">
            {experience.itinerary.map((step) => (
              <div key={`${step.time}-${step.title}`} className="relative">
                <span className="absolute -left-[31px] top-1 size-3 rounded-full border-2 border-cream-soft bg-forest" />
                <p className="text-xs uppercase tracking-[0.14em] text-muted">{step.time}</p>
                <h3 className="mt-1 font-serif text-xl text-ink">{step.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{step.detail}</p>
              </div>
            ))}
          </div>
        </BaseCard>
      </div>
    </div>
  );
}

function Info({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof CalendarDays;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3 border-b border-border-warm pb-4 last:border-0 last:pb-0">
      <Icon size={20} className="mt-0.5 text-forest" />
      <div>
        <p className="text-xs uppercase tracking-[0.14em] text-muted">{label}</p>
        <p className="mt-1 text-sm font-medium text-ink">{value}</p>
      </div>
    </div>
  );
}

function SectionTitle({
  icon: Icon,
  title,
}: {
  icon: typeof UserRound;
  title: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <Icon size={20} className="text-terracotta" />
      <h2 className="font-serif text-2xl text-ink">{title}</h2>
    </div>
  );
}
