import Link from "next/link";
import { routes } from "@/lib/routes";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border-warm bg-cream text-ink">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-16 md:grid-cols-2 lg:px-20">
        <div>
          <p className="font-serif text-2xl text-forest">EcoTour Alpha</p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
            Empowering local communities through sustainable, narrative-driven tourism.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-8 md:grid-cols-3">
          <div>
          <p className="text-xs uppercase tracking-[0.16em] text-forest">Explore</p>
          <ul className="mt-4 space-y-2 text-sm text-muted">
            <li>
              <Link href={routes.home} className="hover:underline">
                Discover
              </Link>
            </li>
            <li>
              <Link href="/collections" className="hover:underline">
                Collections
              </Link>
            </li>
            <li>
              <Link href="/communities" className="hover:underline">
                Communities
              </Link>
            </li>
            <li>
              <Link href="/missions" className="hover:underline">
                Missions
              </Link>
            </li>
          </ul>
          </div>
          <div>
          <p className="text-xs uppercase tracking-[0.16em] text-forest">Company</p>
          <ul className="mt-4 space-y-2 text-sm text-muted">
            <li><a href="#" className="hover:text-terracotta">About</a></li>
            <li><a href="#" className="hover:text-terracotta">Contact</a></li>
            <li><a href="#" className="hover:text-terracotta">Impact report</a></li>
          </ul>
          </div>
          <div>
          <p className="text-xs uppercase tracking-[0.16em] text-forest">Your journey</p>
          <ul className="mt-4 space-y-2 text-sm text-muted">
            <li>
              <Link href={routes.passport} className="hover:underline">
                Eco Passport
              </Link>
            </li>
            <li>
              <Link href={routes.history} className="hover:underline">
                Activity History
              </Link>
            </li>
            <li>
              <Link href={routes.login} className="hover:underline">
                Sign in
              </Link>
            </li>
          </ul>
          </div>
        </div>
        <div className="border-t border-border-warm pt-8 text-xs text-muted md:col-span-2">
          © 2024 EcoTour Alpha. Digital stewards for community development.
        </div>
      </div>
    </footer>
  );
}
