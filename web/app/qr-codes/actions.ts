'use server';

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { authedApi } from "@/lib/ecotour-api";
import { routes } from "@/lib/routes";
import { validateHostQr, type HostQrFormState } from "@/lib/host-qr-form";

export async function createAdminQr(formData: FormData) {
  "use server";
  const missionIds = formData.getAll("missionIds").map(String).filter(Boolean);
  const type = String(formData.get("type") ?? "LIMITED_USE");
  const scanLimitRaw = String(formData.get("scanLimit") ?? "").trim();
  const expiresRaw = String(formData.get("expiresAt") ?? "").trim();
  const body: Record<string, unknown> = { missionIds, type };
  if (type === "LIMITED_USE") {
    body.scanLimit = Number(scanLimitRaw);
    if (expiresRaw) {
      body.expiresAt = new Date(expiresRaw).toISOString();
    }
  }
  const response = await authedApi("/api/v1/qr-codes", {
    method: "POST",
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    redirect(`${routes.qrCodeNew}?error=1`);
  }
  const created = (await response.json()) as { id: string };
  redirect(routes.qrCode(created.id));
}

export async function createHostQr(_previous: HostQrFormState, formData: FormData): Promise<HostQrFormState> {
  "use server";
  const values = { experienceId: String(formData.get('experienceId') ?? '').trim(), type: String(formData.get('type') ?? ''), scanLimit: String(formData.get('scanLimit') ?? '').trim(), expiresAt: String(formData.get('expiresAt') ?? '').trim() };
  const validated = validateHostQr(values);
  if (validated.error) return { error: validated.error, values };
  let createdId: string;
  let sent = false;
  try {
    const accountResponse = await authedApi('/api/v1/me');
    if (!accountResponse.ok) return { error: 'Unable to verify your session. Sign in again.', values };
    const account = await accountResponse.json();
    if (account.role !== 'HOST') return { error: 'Only the experience host can generate this code.', values };
    const experienceResponse = await authedApi(`/api/v1/experiences/${values.experienceId}`);
    if (!experienceResponse.ok) return { error: 'Unable to load this experience. Please try again.', values };
    const experience = await experienceResponse.json();
    if (typeof account.id !== 'string' || experience.hostId !== account.id) return { error: 'This experience is not assigned to your account.', values };
    sent = true;
    const response = await authedApi(`/api/v1/experiences/${values.experienceId}/qr-codes`, { method: 'POST', body: JSON.stringify(validated.body), signal: AbortSignal.timeout(15000) });
    if (!response.ok) {
      if (response.status >= 500 || response.status === 408) return { error: 'The creation result is unknown. Check My QR codes before trying again.', unresolved: true, values };
      return { error: response.status === 403 ? 'You no longer have permission to generate this code.' : response.status === 401 ? 'Your session has expired. Sign in again.' : 'The code could not be generated. Review the fields and try again.', values };
    }
    const created = await response.json();
    if (typeof created.id !== 'string' || !/^[0-9a-f-]{36}$/i.test(created.id)) throw new Error('Invalid response');
    createdId = created.id;
  } catch {
    return { error: sent ? 'The creation result is unknown. Check My QR codes before trying again.' : 'Unable to connect to EcoTour. Please try again.', unresolved: sent, values };
  }
  revalidatePath(routes.qrCodes);
  revalidatePath('/host/qr/codes');
  redirect(`/host/qr/codes/${createdId}`);
}

export async function setQrStatus(formData: FormData) {
  "use server";
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  const response = await authedApi(`/api/v1/qr-codes/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
  if (!response.ok) {
    redirect(`${routes.qrCode(id)}?error=1`);
  }
  revalidatePath(routes.qrCode(id));
  revalidatePath(routes.qrCodes);
}
