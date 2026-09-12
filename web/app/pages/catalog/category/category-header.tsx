import type { Category } from "@/lib/types";
import { Media } from "@/app/pages/components/media";

export function CategoryHeader({ category }: { category: Category }) {
  const isCoffee = category.slug === "coffee";

  return (
    <header className="mb-[120px] grid items-center gap-6 md:grid-cols-12">
      <div className="md:col-span-5">
        <span className="mb-4 inline-block rounded bg-border-warm px-3 py-1 text-xs font-semibold uppercase tracking-[0.08em] text-forest">
          Curiosity Category
        </span>
        <h1 className="mb-4 font-serif text-3xl font-semibold leading-tight text-forest md:text-6xl md:leading-[1.1]">
          {isCoffee ? "Discover Coffee: From Bean to Community." : `Discover ${category.name}.`}
        </h1>
        <p className="mb-8 max-w-md text-lg leading-relaxed text-muted">{category.description}</p>
      </div>
      <div className="md:col-span-6 md:col-start-7">
        <div className="relative aspect-[4/3] overflow-hidden rounded border border-border-warm">
          <Media src={category.imageSrc} alt={category.name} className="h-full w-full" sizes="50vw" priority />
        </div>
      </div>
    </header>
  );
}
