import { Chip } from "@/app/pages/components/badge";

export type FilterOption = {
  id: string;
  label: string;
  href: string;
};

export function FilterBar({
  options,
  activeId,
  label = "Filter",
}: {
  options: FilterOption[];
  activeId: string;
  label?: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label={label}>
      {options.map((option) => (
        <Chip key={option.id} href={option.href} selected={option.id === activeId}>
          {option.label}
        </Chip>
      ))}
    </div>
  );
}
