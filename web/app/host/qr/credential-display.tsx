'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Copy, RefreshCw, X } from 'lucide-react';
import type { QrCodeResponse } from '@/lib/ecotour-api';
import { serviceDate, serviceTime } from '@/lib/host-workspace-model';
import { StatusBadge } from '../workspace-components';
import { refreshCredential, revokeCredential } from './credential-actions';

export function CredentialDisplay({ initial, experienceTitle }: { initial: QrCodeResponse; experienceTitle: string }) {
  const [qr, setQr] = useState(initial);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [copied, setCopied] = useState(false);
  const [now, setNow] = useState<number | null>(null);
  const locked = useRef(false);
  const actionLocked = useRef(false);
  const mounted = useRef(true);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    mounted.current = true;
    async function poll() {
      setNow(Date.now());
      if (locked.current || document.visibilityState === 'hidden') return;
      locked.current = true;
      try { const result = await refreshCredential(initial.id); if (!mounted.current) return; if (result.qr) { setQr(result.qr); setError(''); } else setError(result.error ?? 'Unable to refresh code.'); }
      finally { locked.current = false; }
    }
    void poll();
    const timer = setInterval(() => { void poll(); }, 5000);
    return () => { mounted.current = false; clearInterval(timer); };
  }, [initial.id]);
  useEffect(() => { if (confirm) dialog.current?.showModal(); else dialog.current?.close(); }, [confirm]);
  async function update(revoke: boolean) {
    if (actionLocked.current) return;
    actionLocked.current = true; setBusy(true);
    while (locked.current && mounted.current) await new Promise(resolve => setTimeout(resolve, 50));
    if (!mounted.current) { actionLocked.current = false; return; }
    locked.current = true;
    try { const result = await (revoke ? revokeCredential(qr.id) : refreshCredential(qr.id)); if (!mounted.current) return; if (result.qr) { setQr(result.qr); setError(''); setConfirm(false); } else { setError(result.error ?? 'Unable to update code.'); setConfirm(false); } }
    finally { locked.current = false; actionLocked.current = false; if (mounted.current) setBusy(false); }
  }
  const expired = qr.expiresAt != null && now != null && Date.parse(qr.expiresAt) <= now;
  const exhausted = qr.scanLimit != null && qr.scanCount >= qr.scanLimit;
  const status = qr.status === 'INACTIVE' ? 'INACTIVE' : expired ? 'EXPIRED' : exhausted ? 'EXHAUSTED' : 'ACTIVE';
  return <main className="host-credential host-stack"><header className="host-header"><Link className="host-icon" href="/host/qr/codes" aria-label="Close code" title="Close code"><X size={20} /></Link><h1 style={{ flex: 1 }}>Field QR Credential</h1><StatusBadge status={status} label={status === 'INACTIVE' ? 'Revoked' : undefined} /></header>
    <div className="host-qr-panel"><p className="host-muted">{qr.missions.map(m => m.title).join(', ')}</p><h2>{experienceTitle}</h2>{status === 'ACTIVE' && !error ? <div className="host-qr-square"><QRCodeSVG value={qr.payloadUrl} size={190} marginSize={0} level="M" title={`Verification code for ${experienceTitle}`} /></div> : <div className="host-qr-square flex items-center justify-center"><p role="status">{error ? 'Refresh to confirm code status.' : `Code ${status.toLowerCase()}`}</p></div>}<p className="text-sm font-semibold">Experience verification code</p><hr className="my-5 border-[#dce5dc]" /><p className="host-muted">Manual station code</p><p className="host-code">{qr.publicToken}</p><button className="host-action mt-3" onClick={async () => { try { await navigator.clipboard.writeText(qr.publicToken); setCopied(true); } catch { setError('Copy unavailable. Select the station code to copy it.'); } }}><Copy size={16} />{copied ? 'Copied' : 'Copy code'}</button></div>
    <section className="host-section host-stack"><div className="host-row"><span className="text-sm">Usage status</span><strong className="text-sm">{qr.scanCount} used{qr.scanLimit != null ? ` / ${qr.scanLimit} max (${Math.max(0, qr.scanLimit - qr.scanCount)} remaining)` : ' / unlimited'}</strong></div><dl className="host-fields"><div><dt>Server expiry</dt><dd>{qr.expiresAt ? <>{serviceDate(qr.expiresAt)}<br />{serviceTime(qr.expiresAt)} (Vietnam)</> : 'Does not expire'}</dd></div><div><dt>Scope</dt><dd>This Experience<p className="host-muted">Confirmed booking owners only</p></dd></div></dl></section>
    {error && <p role="alert" className="host-error rounded p-3 text-sm">{error}</p>}<div className="host-row"><button className="host-action" disabled={busy} onClick={() => void update(false)}><RefreshCw size={16} />Refresh status</button><button className="host-action danger" disabled={busy || qr.status === 'INACTIVE'} onClick={() => setConfirm(true)}><X size={16} />Revoke credential</button></div><p className="host-muted text-center">Closing this screen does not revoke the code.</p>
    <dialog ref={dialog} onCancel={() => setConfirm(false)} className="host-card m-auto max-w-sm w-[calc(100%-32px)] backdrop:bg-black/40" aria-labelledby="revoke-title"><div className="host-stack"><h2 id="revoke-title">Revoke this credential?</h2><p className="text-sm">Travelers will no longer be able to use it to verify or complete their Mission.</p><button className="host-action danger" disabled={busy} onClick={() => void update(true)}>{busy ? 'Revoking...' : 'Revoke'}</button><button className="host-action" disabled={busy} onClick={() => setConfirm(false)}>Keep active</button></div></dialog>
  </main>;
}
