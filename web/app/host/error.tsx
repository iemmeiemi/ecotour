'use client';
import Link from 'next/link';
export default function HostError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) { return <section className="host-stack"><h1>Workspace unavailable</h1><p role="alert">{error.message || 'Unable to load your Host workspace.'}</p><div className="host-row"><button className="host-action" onClick={reset}>Retry</button><Link className="host-action" href="/me">Account</Link><Link className="host-action" href="/login?callbackUrl=%2Fhost">Sign in again</Link></div></section>; }
