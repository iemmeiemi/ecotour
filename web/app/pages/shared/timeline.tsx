import { cn } from "@/lib/cn";

export function Timeline({ children, className }: { children: React.ReactNode; className?: string }) {
  return <ol className={cn("relative space-y-8 border-l border-border-warm pl-6", className)}>{children}</ol>;
}

export function TimelineItem({
  eyebrow,
  title,
  children,
}: {
  eyebrow?: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <li className="relative">
      <span className="absolute -left-[31px] top-1.5 size-3 rounded-full border-2 border-forest bg-cream" />
      {eyebrow ? <p className="text-xs uppercase tracking-[0.14em] text-terracotta">{eyebrow}</p> : null}
      <h3 className="mt-1 font-serif text-xl text-ink">{title}</h3>
      {children ? <div className="mt-2 text-sm leading-relaxed text-muted">{children}</div> : null}
    </li>
  );
}
