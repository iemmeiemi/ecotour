import type { Experience, Mission } from "@/lib/types";
import { ExperienceCard } from "@/app/pages/catalog/cards/experience-card";
import { EmptyState } from "@/app/pages/components/feedback";

export function ExperienceSelection({
  mission,
  experiences,
}: {
  mission: Mission;
  experiences: Experience[];
}) {
  return (
    <section className="border-t border-border-warm py-8">
      <div className="mb-8 text-center">
        <h2 className="font-serif text-3xl text-ink">How do you want to experience this?</h2>
        <p className="mt-2 text-base text-muted">Choose your pace and level of guidance.</p>
      </div>
      {experiences.length === 0 ? (
        <EmptyState
          title="No hosted Experiences yet"
          description={`${mission.name} can still be done as a self-guided Mission. Booking is not required.`}
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {experiences.map((experience) => (
            <ExperienceCard key={experience.slug} experience={experience} variant="booking" />
          ))}
        </div>
      )}
    </section>
  );
}
