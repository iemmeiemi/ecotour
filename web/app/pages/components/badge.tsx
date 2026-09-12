import Link from "next/link";
import type { ActivityStatus } from "@/lib/types";
import { cn } from "@/lib/cn";

type BadgeProps = {
  children: React.ReactNode;
  className?: string;
  tone?: "forest" | "terracotta" | "muted" | "success" | "cream";
  pill?: boolean;
};

const tones = {
  forest: "bg-forest text-cream-soft",
  terracotta: "bg-terracotta text-cream-soft",
  muted: "bg-cream-muted text-muted",
  success: "bg-success-bg text-success-fg",
  cream: "bg-cream-soft text-forest border border-border-warm",
} as const;

export function Badge({ children, className, tone = "cream", pill = true }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em]",
        pill ? "rounded-full" : "rounded",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

type ChipProps = {
  children: React.ReactNode;
  href?: string;
  selected?: boolean;
  className?: string;
};

export function Chip({ children, href, selected, className }: ChipProps) {
  const classNames = cn(
    "inline-flex items-center rounded-full border px-4 py-2 text-xs uppercase tracking-[0.12em] transition-colors",
    selected
      ? "border-forest bg-forest text-cream-soft"
      : "border-border-warm bg-cream-soft text-ink hover:border-forest",
    className,
  );
  if (href) {
    return (
      <Link href={href} className={classNames}>
        {children}
      </Link>
    );
  }
  return <span className={classNames}>{children}</span>;
}

const statusCopy: Record<ActivityStatus, { label: string; tone: BadgeProps["tone"] }> = {
  completed: { label: "Completed", tone: "success" },
  booked: { label: "Booked", tone: "forest" },
  validated: { label: "Validated", tone: "terracotta" },
  cancelled: { label: "Cancelled", tone: "muted" },
  pending: { label: "Pending", tone: "cream" },
};

export function StatusBadge({ status }: { status: ActivityStatus }) {
  const copy = statusCopy[status];
  return <Badge tone={copy.tone}>{copy.label}</Badge>;
}
