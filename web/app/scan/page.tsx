import type { Metadata } from "next";
import { Container } from "@/app/pages/layout/container";
import { PageHeader } from "@/app/pages/layout/page-header";
import { browserApiUrl } from "@/lib/ecotour-api";
import { QrScanner } from "./qr-scanner";

export const metadata: Metadata = { title: "Scan QR" };

type Props = PageProps<"/scan">;

export default async function ScanPage({ searchParams }: Props) {
  const query = await searchParams;
  const initialToken = typeof query.t === "string" ? query.t : undefined;

  return (
    <Container as="main" className="space-y-10 py-10">
      <PageHeader
        eyebrow="Verification"
        title="Scan an EcoTour QR"
        description="You do not need to sign in to scan. The server still validates the QR. A successful scan is a verification event — it does not automatically complete a Mission."
      />
      <QrScanner apiUrl={browserApiUrl} initialToken={initialToken} />
    </Container>
  );
}
