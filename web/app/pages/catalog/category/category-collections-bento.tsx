import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { CategoryShowcase } from "@/lib/types";
import { Media } from "@/app/pages/components/media";

/** Reuses the same large+stacked media bento pattern as CommunityDiscoveryBento. */
export function CategoryCollectionsBento({ showcase }: { showcase: CategoryShowcase }) {
  return (
    <section>
      <h2 className="mb-8 font-serif text-3xl text-forest">Featured Collections</h2>
      <div className="grid h-auto gap-6 md:h-[600px] md:grid-cols-3">
        <article className="group relative flex h-[400px] cursor-pointer flex-col justify-end overflow-hidden rounded border border-border-warm md:col-span-2 md:h-full">
          <div className="absolute inset-0 transition-transform duration-700 group-hover:scale-105">
            <Media
              src={showcase.featured.imageSrc}
              alt={showcase.featured.title}
              className="h-full w-full"
              sizes="60vw"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/20 to-transparent" />
          <div className="relative z-10 p-6 text-cream">
            <div className="mb-2 flex flex-wrap gap-2">
              {showcase.featured.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded bg-cream/20 px-2 py-1 text-xs font-semibold uppercase tracking-[0.08em] backdrop-blur-sm"
                >
                  {tag}
                </span>
              ))}
            </div>
            <h3 className="mb-2 font-serif text-3xl text-cream">{showcase.featured.title}</h3>
            <p className="mb-4 max-w-lg text-base leading-relaxed text-cream/90">{showcase.featured.detail}</p>
            <Link
              href={showcase.featured.href}
              className="inline-flex items-center gap-1 border-b border-cream pb-1 text-xs font-semibold uppercase tracking-[0.16em] text-cream hover:border-terracotta hover:text-terracotta"
            >
              {showcase.featured.cta} <ArrowRight size={14} />
            </Link>
          </div>
        </article>

        <div className="flex h-full flex-col gap-6">
          {showcase.sideStories.map((story) => (
            <article
              key={story.title}
              className="group relative min-h-[250px] flex-1 cursor-pointer overflow-hidden rounded border border-border-warm bg-cream-muted"
            >
              <div className="absolute inset-0 opacity-80 transition-opacity duration-500 group-hover:opacity-100">
                <Media src={story.imageSrc} alt={story.title} className="h-full w-full" sizes="33vw" />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-ink/90 to-transparent" />
              <div className="relative z-10 flex h-full flex-col justify-end p-6 text-cream">
                <h3 className="mb-1 font-serif text-xl text-cream">{story.title}</h3>
                <p className="text-sm leading-relaxed text-cream/80">{story.detail}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
