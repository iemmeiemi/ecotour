import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { auth } from "@/auth";
import { Container } from "@/app/pages/layout/container";
import { PageHeader } from "@/app/pages/layout/page-header";
import { Button } from "@/app/pages/components/button";
import { BaseCard } from "@/app/pages/components/card";
import { authedApi, type QrCodeResponse } from "@/lib/ecotour-api";
import { routes } from "@/lib/routes";

export const metadata: Metadata = { title: "QR codes" };

export default async function QrCodesPage() {
  const session = await auth();
  if (!session?.accessToken) {
    redirect(routes.login);
  }
  const accountResponse = await authedApi('/api/v1/me');
  if (accountResponse.ok && (await accountResponse.json()).role === 'HOST') redirect('/host/qr/codes');

  const response = await authedApi("/api/v1/qr-codes");
  const items = response.ok ? ((await response.json()) as QrCodeResponse[]) : [];

  return (
    <Container as="main" className="space-y-10 py-10">
      <PageHeader
        eyebrow="QR management"
        title="QR codes"
        description="Admin can create multi-mission QR codes. Hosts see QR they generated from an Experience. Deactivate a permanent QR to stop further valid scans."
        actions={
          <>
            <Button href={routes.qrCodeNew}>Create QR</Button>
            <Button href={routes.hostQr} variant="secondary">
              Host generate
            </Button>
          </>
        }
      />
      {items.length === 0 ? (
        <p className="text-sm text-muted">No QR codes yet, or this account cannot list them.</p>
      ) : (
        <div className="grid gap-4">
          {items.map((item) => (
            <BaseCard key={item.id} as="div" className="flex flex-wrap items-center justify-between gap-4 p-5">
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-muted">
                  {item.type} · {item.status} · {item.source}
                </p>
                <p className="mt-1 font-medium text-ink">
                  {item.missions.map((mission) => mission.title).join(" · ") || "No missions"}
                </p>
                <p className="mt-1 text-xs text-muted">
                  Scans {item.scanCount}
                  {item.scanLimit != null ? ` / ${item.scanLimit}` : ""}
                </p>
              </div>
              <Button href={routes.qrCode(item.id)} size="sm" variant="secondary">
                View
              </Button>
            </BaseCard>
          ))}
        </div>
      )}
    </Container>
  );
}
