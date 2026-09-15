'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { QrCode } from 'lucide-react';
import { Button } from '@/app/pages/components/button';
import { createHostQr } from '@/app/qr-codes/actions';
import type { HostExperienceOption, HostQrFormState } from '@/lib/host-qr-form';

const field = 'mt-2 w-full rounded-lg border border-border-warm bg-white px-3 py-2.5 text-sm text-ink';
export function HostQrForm({ experiences, initialExperienceId }: { experiences: HostExperienceOption[]; initialExperienceId?: string }) {
  const [state, action, pending] = useActionState<HostQrFormState, FormData>(createHostQr, {});
  const [type, setType] = useState('LIMITED_USE');
  const submitted = useRef(false);
  useEffect(() => { if (!pending) submitted.current = false; }, [pending, state]);
  const blocked = pending || !!state.unresolved;
  return <form action={action} className="max-w-xl space-y-5" onSubmit={event => {
    if (submitted.current || blocked) { event.preventDefault(); return; }
    submitted.current = true;
  }}>
    <fieldset disabled={blocked} className="space-y-5">
      <label className="block text-sm font-medium">Experience
        <select name="experienceId" className={field} required defaultValue={state.values?.experienceId ?? initialExperienceId ?? experiences[0]?.id}>
          {experiences.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
        </select>
      </label>
      <label className="block text-sm font-medium">Code type
        <select name="type" value={type} onChange={event => setType(event.target.value)} className={field}>
          <option value="LIMITED_USE">Limited use</option><option value="PERMANENT">Permanent</option>
        </select>
      </label>
      {type === 'LIMITED_USE' && <>
        <label className="block text-sm font-medium">Scan limit
          <input name="scanLimit" type="number" min={1} max={2147483647} step={1} required defaultValue={state.values?.scanLimit ?? '10'} className={field} />
        </label>
        <label className="block text-sm font-medium">Expires at (Vietnam time, UTC+7; optional)
          <input name="expiresAt" type="datetime-local" defaultValue={state.values?.expiresAt ?? ''} className={field} />
        </label>
      </>}
    </fieldset>
    {state.error && <p role="alert" className="text-sm text-terracotta">{state.error}</p>}
    <div className="flex flex-wrap gap-3">
      <Button type="submit" disabled={blocked} aria-busy={pending} className="min-h-12 tracking-normal normal-case"><QrCode size={18} aria-hidden />{pending ? 'Generating...' : 'Generate QR'}</Button>
      <Button href="/host/qr/codes" variant="secondary" className="min-h-11 tracking-normal normal-case">My QR codes</Button>
    </div>
  </form>;
}
