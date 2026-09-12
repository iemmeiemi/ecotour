import Link from "next/link";
import type { Category } from "@/lib/types";
import { routes } from "@/lib/routes";
import { Media } from "@/app/pages/components/media";

type CategoryCardProps = {
  category: Category;
  variant?: "card" | "chip";
  href?: string;
};

export function CategoryCard({ category, variant = "card", href }: CategoryCardProps) {
  const destination = href ?? routes.category(category.slug);

  if (variant === "chip") {
    return (
      <Link
        href={destination}
        className="inline-flex items-center rounded-full border border-border-warm bg-cream-soft px-5 py-2 text-xs uppercase tracking-[0.14em] text-ink hover:border-forest hover:text-forest"
      >
        {category.name}
      </Link>
    );
  }

  return (
    <Link
      href={destination}
      className="group relative flex aspect-[3/4] items-end overflow-hidden rounded border border-border-warm bg-cream-soft p-4 transition-transform hover:-translate-y-1"
    >
      <div className="absolute inset-0 transition-transform duration-700 group-hover:scale-105">
        <Media src={category.imageSrc} alt={category.name} className="h-full w-full" sizes="25vw" />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-ink/80 to-transparent" />
      <span className="relative z-10 font-serif text-2xl text-cream transition-colors group-hover:text-terracotta md:text-3xl">
        {category.name}
      </span>
    </Link>
  );
}

export function CategoryChip(props: Omit<CategoryCardProps, "variant">) {
  return <CategoryCard {...props} variant="chip" />;
}
