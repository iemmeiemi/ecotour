'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { Header } from './header';
import { SiteFooter } from './site-footer';

export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname === '/host' || pathname.startsWith('/host/')) return <>{children}</>;
  return <div className="flex min-h-screen flex-1 flex-col pb-20 pt-20 md:pb-0"><Header /><div className="flex flex-1 flex-col">{children}</div><SiteFooter /></div>;
}
