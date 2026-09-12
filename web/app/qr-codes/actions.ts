import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { authedApi } from "@/lib/ecotour-api";
import { routes } from "@/lib/routes";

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

export async function createHostQr(formData: FormData) {
  "use server";
  const experienceId = String(formData.get("experienceId") ?? "").trim();
  const type = String(formData.get("type") ?? "LIMITED_USE");
  const scanLimitRaw = String(formData.get("scanLimit") ?? "").trim();
  const expiresRaw = String(formData.get("expiresAt") ?? "").trim();
  const body: Record<string, unknown> = { type };
  if (type === "LIMITED_USE") {
    body.scanLimit = Number(scanLimitRaw);
    if (expiresRaw) {
      body.expiresAt = new Date(expiresRaw).toISOString();
    }
  }
  const response = await authedApi(`/api/v1/experiences/${experienceId}/qr-codes`, {
    method: "POST",
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    redirect(`${routes.hostQr}?error=1`);
  }
  const created = (await response.json()) as { id: string };
  redirect(routes.qrCode(created.id));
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
