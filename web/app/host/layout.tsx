import { Inter } from 'next/font/google';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { HostNav } from './workspace-components';
import './host.css';

const inter = Inter({ subsets: ['latin', 'vietnamese'], display: 'swap' });
export default async function HostLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.accessToken) redirect('/login?callbackUrl=%2Fhost');
  return <div className={`${inter.className} host-workspace`}><div className="host-content">{children}</div><HostNav /></div>;
}
