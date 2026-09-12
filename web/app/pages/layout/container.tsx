import { cn } from "@/lib/cn";

export function Container({
  children,
  className,
  as: Tag = "div",
}: {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "main" | "section";
}) {
  return (
    <Tag className={cn("mx-auto w-full max-w-[1440px] px-5 lg:px-20", className)}>{children}</Tag>
  );
}

export function TwoColumn({
  main,
  side,
  className,
}: {
  main: React.ReactNode;
  side: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start", className)}>
      <div>{main}</div>
      <aside>{side}</aside>
    </div>
  );
}
