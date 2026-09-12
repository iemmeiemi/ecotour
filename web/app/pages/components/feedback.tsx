import { CircleAlert, Compass } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { AppIcon, iconSize } from "./icons";

type StateProps = {
  title: string;
  description?: string;
  className?: string;
  action?: { href: string; label: string };
};

export function EmptyState({ title, description, className, action }: StateProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-dashed border-border-warm bg-cream-soft px-8 py-16 text-center",
        className,
      )}
    >
      <AppIcon icon={Compass} size={iconSize.lg} className="mx-auto text-muted" />
      <h2 className="mt-4 font-serif text-2xl text-ink">{title}</h2>
      {description ? <p className="mx-auto mt-2 max-w-md text-sm text-muted">{description}</p> : null}
      {action ? (
        <Button href={action.href} className="mt-6" size="sm">
          {action.label}
        </Button>
      ) : null}
    </div>
  );
}

export function LoadingState({ title = "Loading", description, className }: StateProps) {
  return (
    <div className={cn("px-8 py-16 text-center text-muted", className)} role="status">
      <p className="text-xs uppercase tracking-[0.16em]">{title}</p>
      {description ? <p className="mt-2 text-sm">{description}</p> : null}
    </div>
  );
}

export function ErrorState({ title, description, className, action }: StateProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-terracotta/30 bg-cream-soft px-8 py-16 text-center",
        className,
      )}
    >
      <AppIcon icon={CircleAlert} size={iconSize.lg} className="mx-auto text-terracotta" />
      <h2 className="mt-4 font-serif text-2xl text-ink">{title}</h2>
      {description ? <p className="mx-auto mt-2 max-w-md text-sm text-muted">{description}</p> : null}
      {action ? (
        <Button href={action.href} className="mt-6" size="sm">
          {action.label}
        </Button>
      ) : null}
    </div>
  );
}
