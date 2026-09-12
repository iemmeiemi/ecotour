import { cn } from "@/lib/cn";

type BaseCardProps = {
  children: React.ReactNode;
  className?: string;
  as?: "article" | "div" | "section";
};

export function BaseCard({ children, className, as: Tag = "article" }: BaseCardProps) {
  return (
    <Tag
      className={cn(
        "overflow-hidden rounded border border-border-warm bg-cream-soft shadow-[0_1px_0_rgba(26,26,26,0.04)]",
        className,
      )}
    >
      {children}
    </Tag>
  );
}
