import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Collection } from "@/lib/types";
import { routes } from "@/lib/routes";
import { Media } from "@/app/pages/components/media";

export function FeaturedJourneyCard({
  collection,
  eyebrow = "Featured Collection",
}: {
  collection: Collection;
  eyebrow?: string;
}) {
  return (
    <article className="group relative flex min-h-[400px] flex-col justify-end overflow-hidden rounded border border-border-warm bg-cream-soft p-8">
      <div className="absolute inset-0 transition-transform duration-1000 group-hover:scale-105">
        <Media src={collection.imageSrc} alt={collection.name} className="h-full w-full" sizes="50vw" />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/20 to-transparent" />
      <div className="relative z-10 max-w-lg text-cream">
        <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.08em] text-border-warm">
          {eyebrow}
        </span>
        <h3 className="mb-4 font-serif text-3xl font-semibold text-cream md:text-4xl">{collection.name}</h3>
        <p className="mb-8 text-base leading-relaxed text-cream-muted">{collection.summary}</p>
        <Link
          href={routes.collection(collection.slug)}
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-cream hover:text-terracotta"
        >
          Explore Collection <ArrowRight size={16} />
        </Link>
      </div>
    </article>
  );
}
