import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { auth } from "@/auth";
import { Container } from "@/app/pages/layout/container";
import { PageHeader } from "@/app/pages/layout/page-header";
import { Button } from "@/app/pages/components/button";
import { authedApi, type QrCodeResponse } from "@/lib/ecotour-api";
import { routes } from "@/lib/routes";
import { setQrStatus } from "../actions";
import { QrPreview } from "../qr-preview";

type Props = PageProps<"/qr-codes/[id]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `QR ${(await params).id}` };
}

export default async function QrDetailPage({ params, searchParams }: Props) {
  const session = await auth();
  if (!session?.accessToken) {
    redirect(routes.login);
  }
  const { id } = await params;
  const query = await searchParams;
  const response = await authedApi(`/api/v1/qr-codes/${id}`);
  if (response.status === 404) {
    notFound();
  }
  if (!response.ok) {
    redirect(routes.qrCodes);
  }
  const qr = (await response.json()) as QrCodeResponse;
  if (qr.source === 'HOST') redirect(`/host/qr/codes/${encodeURIComponent(id)}`);

  return (
    <Container as="main" className="space-y-10 py-10">
      <PageHeader
        eyebrow={`${qr.type} · ${qr.status}`}
        title="QR preview"
        description="Share, print, or export this code. The QR contains only an opaque token, not user data."
      />
      {query.error ? <p className="text-sm text-terracotta">Could not update this QR.</p> : null}
      {qr.missions.length > 1 ? (
        <p className="rounded-2xl bg-cream-muted px-4 py-3 text-sm text-ink">
          Linked to {qr.missions.length} missions: {qr.missions.map((mission) => mission.title).join(", ")}.
        </p>
      ) : null}
      <QrPreview value={qr.payloadUrl} title={qr.missions.map((mission) => mission.title).join(", ")} />
      <dl className="grid gap-3 text-sm md:grid-cols-2">
        <div>
          <dt className="text-xs uppercase tracking-[0.12em] text-muted">Scans</dt>
          <dd>
            {qr.scanCount}
            {qr.scanLimit != null ? ` / ${qr.scanLimit}` : " (no limit)"}
          </dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-[0.12em] text-muted">Expires</dt>
          <dd>{qr.expiresAt ?? "Does not expire"}</dd>
        </div>
      </dl>
      <form action={setQrStatus} className="flex flex-wrap gap-3 print:hidden">
        <input type="hidden" name="id" value={qr.id} />
        <input type="hidden" name="status" value={qr.status === "ACTIVE" ? "INACTIVE" : "ACTIVE"} />
        <Button type="submit" variant="secondary">
          {qr.status === "ACTIVE" ? "Deactivate" : "Reactivate"}
        </Button>
        <Button href={routes.qrCodes} variant="ghost">
          Back to list
        </Button>
      </form>
    </Container>
  );
}
