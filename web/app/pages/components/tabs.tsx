import Link from "next/link";
import { cn } from "@/lib/cn";

export type TabItem = {
  id: string;
  label: string;
  href: string;
};

export function Tabs({ items, activeId, className }: { items: TabItem[]; activeId: string; className?: string }) {
  return (
    <div role="tablist" className={cn("flex flex-wrap gap-2 border-b border-border-warm", className)}>
      {items.map((item) => {
        const active = item.id === activeId;
        return (
          <Link
            key={item.id}
            href={item.href}
            role="tab"
            aria-selected={active}
            className={cn(
              "-mb-px border-b-2 px-1 pb-3 text-xs uppercase tracking-[0.14em]",
              active ? "border-forest text-forest" : "border-transparent text-muted hover:text-ink",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </div>
  );
}
