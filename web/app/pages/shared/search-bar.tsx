import { Search } from "lucide-react";
import { AppIcon, iconSize } from "@/app/pages/components/icons";

export function SearchBar({
  action = "/missions",
  placeholder = "What are you curious about?",
  name = "q",
}: {
  action?: string;
  placeholder?: string;
  name?: string;
}) {
  return (
    <form action={action} method="get" role="search" className="w-full">
      <label className="sr-only" htmlFor="discovery-search">
        Search
      </label>
      <div className="flex items-center gap-2 rounded-full border border-border-warm bg-cream-soft px-4 py-2 shadow-sm">
        <AppIcon icon={Search} size={iconSize.md} className="text-muted" />
        <input
          id="discovery-search"
          name={name}
          type="search"
          placeholder={placeholder}
          className="h-10 w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted"
        />
        <button
          type="submit"
          className="rounded-full bg-forest px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-cream-soft"
        >
          Search
        </button>
      </div>
    </form>
  );
}
