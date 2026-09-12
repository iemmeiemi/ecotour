import type { LucideIcon } from "lucide-react";
import { AppIcon, iconSize } from "@/app/pages/components/icons";
import { cn } from "@/lib/cn";

export type MetadataItem = {
  icon?: LucideIcon;
  label: string;
};

export function MetadataRow({ items, className }: { items: MetadataItem[]; className?: string }) {
  return (
    <ul className={cn("flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted", className)}>
      {items.map((item) => (
        <li key={item.label} className="inline-flex items-center gap-1.5">
          {item.icon ? <AppIcon icon={item.icon} size={iconSize.meta} /> : null}
          <span>{item.label}</span>
        </li>
      ))}
    </ul>
  );
}
