"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, ClipboardList, Compass, Search, UserRound, Users } from "lucide-react";
import { IconButton } from "@/app/pages/components/button";
import { AppIcon, iconSize } from "@/app/pages/components/icons";
import { cn } from "@/lib/cn";
import { routes } from "@/lib/routes";

const nav = [
  { href: routes.home, label: "Discover" },
  { href: "/collections", label: "Collections" },
  { href: "/communities", label: "Communities" },
  { href: "/missions", label: "Missions" },
  { href: routes.passport, label: "Passport" },
];

const mobileNav = [
  { ...nav[0], icon: Compass },
  { ...nav[1], icon: BookOpen },
  { ...nav[2], icon: Users },
  { ...nav[3], icon: ClipboardList },
  { ...nav[4], icon: UserRound },
];

export function Header() {
  const pathname = usePathname();

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 hidden h-20 border-b border-border-warm bg-cream/95 backdrop-blur-md md:block">
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-8 px-5 lg:px-20">
          <Link href={routes.home} className="font-serif text-2xl tracking-tight text-forest">
            EcoTour Alpha
          </Link>

          <nav className="flex items-center gap-8" aria-label="Primary">
            {nav.map((item) => {
              const active =
                item.href === routes.home ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "border-b-2 border-transparent py-1 text-sm transition-colors",
                    active
                      ? "border-forest font-semibold text-forest"
                      : "text-muted hover:border-terracotta hover:text-terracotta",
                  )}
                  aria-current={active ? "page" : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1">
            <IconButton href="/missions" label="Search missions">
              <AppIcon icon={Search} size={iconSize.nav} />
            </IconButton>
            <IconButton href={routes.passport} label="Open passport">
              <AppIcon icon={UserRound} size={iconSize.nav} />
            </IconButton>
          </div>
        </div>
      </header>

      <nav
        className="fixed inset-x-0 bottom-0 z-50 flex h-16 items-center justify-around border-t border-border-warm bg-cream/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
        aria-label="Mobile"
      >
        {mobileNav.map((item) => {
          const active = item.href === routes.home ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-w-14 flex-col items-center gap-1 rounded-lg px-2 py-1.5 text-[10px] uppercase tracking-[0.08em] transition-colors",
                active ? "text-forest" : "text-muted hover:text-terracotta",
              )}
              aria-current={active ? "page" : undefined}
            >
              <AppIcon icon={item.icon} size={iconSize.sm} strokeWidth={active ? 2.5 : 1.75} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
