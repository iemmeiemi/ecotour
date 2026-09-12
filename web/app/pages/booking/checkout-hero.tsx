"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Media } from "@/app/pages/components/media";
import { cn } from "@/lib/cn";

export function CheckoutHero({
  images,
  locationLine,
  title,
  tags,
}: {
  images: string[];
  locationLine: string;
  title: string;
  tags: string[];
}) {
  const slides = images.length ? images : ["/images/stitch/mission.jpg"];
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (slides.length < 2) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % slides.length), 5000);
    return () => window.clearInterval(id);
  }, [slides.length]);

  return (
    <div className="group relative mb-8 aspect-video w-full overflow-hidden rounded-lg">
      <div
        className="flex h-full transition-transform duration-500 ease-in-out"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {slides.map((src, i) => (
          <div key={`${src}-${i}`} className="relative h-full min-w-full">
            <Media src={src} alt="" className="h-full w-full" sizes="60vw" priority={i === 0} />
          </div>
        ))}
      </div>
      <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-ink/90 via-ink/40 to-transparent p-8 md:p-12">
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-white/90">{locationLine}</p>
        <h1 className="max-w-2xl font-serif text-3xl font-semibold leading-tight text-white">{title}</h1>
        {tags.length ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {tags.map((tag) => (
              <span key={tag} className="rounded bg-cream px-3 py-1 text-xs font-semibold uppercase tracking-[0.08em] text-forest">
                {tag}
              </span>
            ))}
          </div>
        ) : null}
      </div>
      {slides.length > 1 ? (
        <>
          <button
            type="button"
            aria-label="Previous image"
            onClick={() => setIndex((i) => (i - 1 + slides.length) % slides.length)}
            className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-cream/20 p-2 text-white opacity-0 backdrop-blur-md transition-opacity hover:bg-cream/40 group-hover:opacity-100"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            type="button"
            aria-label="Next image"
            onClick={() => setIndex((i) => (i + 1) % slides.length)}
            className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-cream/20 p-2 text-white opacity-0 backdrop-blur-md transition-opacity hover:bg-cream/40 group-hover:opacity-100"
          >
            <ChevronRight size={20} />
          </button>
          <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 gap-3">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Go to slide ${i + 1}`}
                onClick={() => setIndex(i)}
                className={cn("size-2 rounded-full", i === index ? "bg-white" : "bg-white/40")}
              />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
