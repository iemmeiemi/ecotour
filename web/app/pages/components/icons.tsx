import type { LucideIcon, LucideProps } from "lucide-react";
import { cn } from "@/lib/cn";

/** Default Lucide sizing for EcoTour UI icons. */
export const iconStroke = 1.75;

export const iconSize = {
  meta: 16,
  sm: 18,
  md: 20,
  nav: 22,
  lg: 24,
} as const;

type AppIconProps = LucideProps & {
  icon: LucideIcon;
  /** Accessible label for standalone icons. Prefer visible text when possible. */
  label?: string;
};

/**
 * Thin Lucide wrapper for consistent size/stroke. Prefer importing Lucide icons
 * directly in components when a wrapper adds no value.
 */
export function AppIcon({
  icon: Icon,
  size = iconSize.md,
  strokeWidth = iconStroke,
  className,
  label,
  ...props
}: AppIconProps) {
  return (
    <Icon
      size={size}
      strokeWidth={strokeWidth}
      className={cn("shrink-0", className)}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? "img" : undefined}
      {...props}
    />
  );
}
