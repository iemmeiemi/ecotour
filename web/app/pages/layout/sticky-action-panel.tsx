import { cn } from "@/lib/cn";

export function StickyActionPanel({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("lg:sticky lg:top-24", className)}>
      <div className="rounded-2xl border border-border-warm bg-cream-soft p-6 shadow-[0_12px_40px_rgba(45,75,55,0.08)]">
        {children}
      </div>
    </div>
  );
}
