import { MapPin } from "lucide-react";
import { AppIcon, iconSize } from "@/app/pages/components/icons";
import { cn } from "@/lib/cn";

export function MapPreview({
  title,
  subtitle,
  className,
}: {
  title: string;
  subtitle?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-border-warm bg-[linear-gradient(160deg,#d7e4d4_0%,#e9dfd3_55%,#f4efe6_100%)] p-6",
        className,
      )}
    >
      {/* Decorative map illustration — not a UI icon glyph */}
      <div className="pointer-events-none absolute inset-0 opacity-40" aria-hidden>
        <svg viewBox="0 0 400 220" className="h-full w-full">
          <path
            d="M20 160 C80 120, 140 180, 200 110 S320 80, 380 140"
            fill="none"
            stroke="currentColor"
            className="text-forest"
            strokeWidth="2"
          />
          <circle cx="210" cy="108" r="8" className="fill-terracotta" />
        </svg>
      </div>
      <div className="relative">
        <p className="text-xs uppercase tracking-[0.16em] text-forest">Map preview</p>
        <p className="mt-2 font-serif text-2xl text-ink">{title}</p>
        {subtitle ? <p className="mt-1 text-sm text-muted">{subtitle}</p> : null}
        <p className="mt-4 inline-flex items-center gap-1 text-xs text-muted">
          <AppIcon icon={MapPin} size={iconSize.meta} />
          Illustrative location — not a live map
        </p>
      </div>
    </div>
  );
}
