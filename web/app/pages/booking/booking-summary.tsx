import { CalendarDays, Clock3, Group, ReceiptText } from "lucide-react";
import { Badge } from "@/app/pages/components/badge";
import { Button } from "@/app/pages/components/button";
import type { Experience, Host } from "@/lib/types";
import { ExperienceSummary, HostSummary } from "@/app/pages/catalog/experience/experience-summary";
import { Media } from "@/app/pages/components/media";

export function BookingStatus({ label = "Booking confirmed" }: { label?: string }) {
  return <Badge tone="success">{label}</Badge>;
}

export function BookingSummary({
  experience,
  dateLabel,
  timeLabel,
  guests,
  reference,
}: {
  experience: Experience;
  dateLabel: string;
  timeLabel: string;
  guests: number;
  reference?: string;
}) {
  return (
    <div className="overflow-hidden rounded border border-border-warm bg-cream-soft">
      <div className="grid md:grid-cols-[220px_1fr]">
        <Media src={experience.imageSrc} alt={experience.name} className="h-56 md:h-full" sizes="25vw" />
        <div className="space-y-4 p-6">
          <ExperienceSummary experience={experience} />
          <dl className="grid gap-4 border-t border-border-warm pt-4 text-sm sm:grid-cols-2">
            <div className="flex items-start gap-2">
              <CalendarDays size={16} className="mt-0.5 text-terracotta" />
              <div><dt className="text-xs uppercase tracking-[0.12em] text-muted">Date</dt><dd className="mt-1 text-ink">{dateLabel}</dd></div>
            </div>
            <div className="flex items-start gap-2">
              <Clock3 size={16} className="mt-0.5 text-terracotta" />
              <div><dt className="text-xs uppercase tracking-[0.12em] text-muted">Time</dt><dd className="mt-1 text-ink">{timeLabel}</dd></div>
            </div>
            <div className="flex items-start gap-2">
              <Group size={16} className="mt-0.5 text-terracotta" />
              <div><dt className="text-xs uppercase tracking-[0.12em] text-muted">Guests</dt><dd className="mt-1 text-ink">{guests} adults</dd></div>
            </div>
            {reference ? (
              <div className="flex items-start gap-2">
                <ReceiptText size={16} className="mt-0.5 text-terracotta" />
                <div><dt className="text-xs uppercase tracking-[0.12em] text-muted">Booking ref</dt><dd className="mt-1 font-mono tracking-widest text-ink">{reference}</dd></div>
              </div>
            ) : null}
          </dl>
        </div>
      </div>
    </div>
  );
}

export function ScheduleSummary({
  dateLabel,
  timeLabel,
  meetingPoint,
}: {
  dateLabel: string;
  timeLabel: string;
  meetingPoint: string;
}) {
  return (
    <div className="rounded-2xl border border-border-warm bg-cream-soft p-5">
      <p className="text-xs uppercase tracking-[0.16em] text-muted">Schedule</p>
      <p className="mt-2 font-serif text-2xl text-ink">
        {dateLabel} · {timeLabel}
      </p>
      <p className="mt-1 text-sm text-muted">Meet at {meetingPoint}</p>
    </div>
  );
}

export function NextAction({ href, label, detail }: { href: string; label: string; detail: string }) {
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted">{detail}</p>
      <Button href={href}>{label}</Button>
    </div>
  );
}

export function PreTripInformation({ items }: { items: string[] }) {
  return (
    <div>
      <h2 className="font-serif text-2xl text-ink">Before you go</h2>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-muted">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

export function BookingHostBlock({ host }: { host: Host }) {
  return (
    <div className="rounded-2xl border border-border-warm p-5">
      <p className="mb-3 text-xs uppercase tracking-[0.16em] text-muted">Host</p>
      <HostSummary host={host} />
    </div>
  );
}
