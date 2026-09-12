import { CalendarDays, CheckSquare, ClipboardList, Group, History, ShieldCheck, Target } from "lucide-react";
import type { Experience, Host, Mission } from "@/lib/types";
import { Media } from "@/app/pages/components/media";
import { CheckoutHero } from "@/app/pages/booking/checkout-hero";

export function CheckoutNarrative({
  experience,
  host,
  mission,
}: {
  experience: Experience;
  host: Host;
  mission: Mission;
}) {
  const title = experience.checkoutTitle ?? `${experience.name} with ${host.listingLabel ?? host.name}`;

  return (
    <div className="flex flex-col gap-4">
      <CheckoutHero
        images={experience.gallerySrcs?.length ? experience.gallerySrcs : [experience.imageSrc]}
        locationLine={experience.locationLine ?? "Local community"}
        title={title}
        tags={experience.heroTags ?? []}
      />

      <div className="my-4 h-px w-full bg-border-warm" />

      <section className="mt-2 flex flex-col gap-4">
        <h2 className="font-serif text-3xl text-forest">Confirm your Journey</h2>
        <div className="grid grid-cols-1 gap-4 rounded-lg border border-border-warm bg-white p-6 sm:grid-cols-2">
          <LogisticsItem
            icon={Group}
            label="Capacity"
            value={experience.slotsLeftLabel ?? `Up to ${experience.capacity} guests`}
          />
          <LogisticsItem
            icon={History}
            label="Past Travelers"
            value={experience.pastTravelersLabel ?? "Travelers have joined this Experience"}
          />
          <LogisticsItem
            icon={CalendarDays}
            label="Type"
            value={experience.seasonTypeLabel ?? "Hosted Experience"}
          />
          <LogisticsItem icon={Target} label="Mission" value={mission.name.replace(/ in .+$/, "")} />
        </div>
      </section>

      <section className="mt-2 flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <div className="relative size-16 shrink-0 overflow-hidden rounded-full border-2 border-cream shadow-sm">
            <Media src={host.avatarSrc} alt={host.name} className="h-full w-full" sizes="64px" />
          </div>
          <div>
            <h3 className="font-serif text-3xl text-forest">Hosted by {host.name}</h3>
            {host.verified ? (
              <span className="mt-1 inline-flex items-center gap-1 rounded bg-[#adcfb4]/30 px-2 py-1 text-xs font-semibold uppercase tracking-[0.08em] text-forest">
                <ShieldCheck size={14} /> {host.title}
              </span>
            ) : null}
          </div>
        </div>
        <p className="text-lg leading-relaxed text-muted">{host.bio}</p>
      </section>

      <div className="my-4 h-px w-full bg-border-warm" />

      <section className="flex flex-col gap-4">
        <div>
          <h3 className="mb-4 font-serif text-3xl text-forest">What to expect</h3>
          <p className="text-lg leading-relaxed text-muted">
            {experience.expectNarrative ?? experience.summary}
          </p>
        </div>
        <div className="rounded-lg border border-border-warm bg-border-warm/30 p-6">
          <h4 className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-ink">
            <ClipboardList size={18} className="text-muted" /> Preparation Checklist
          </h4>
          <ul className="space-y-3 text-base text-muted">
            {experience.checklist.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckSquare size={20} className="mt-0.5 shrink-0 text-terracotta" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mt-4">
        <h3 className="mb-6 font-serif text-3xl text-forest">The Journey</h3>
        <div className="relative space-y-4 border-l border-muted/30 pl-6">
          {experience.itinerary.map((stop) => (
            <div key={`${stop.time}-${stop.title}`} className="relative">
              <div className="absolute -left-[29px] top-1 size-4 rounded-full border-4 border-cream bg-forest" />
              <h4 className="text-sm font-semibold text-ink">
                {stop.time} - {stop.title}
              </h4>
              <p className="mt-1 text-base text-muted">{stop.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function LogisticsItem({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Group;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <Icon className="shrink-0 text-terracotta" size={22} />
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">{label}</p>
        <p className="mt-1 text-base text-ink">{value}</p>
      </div>
    </div>
  );
}
