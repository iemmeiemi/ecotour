import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { auth } from "@/auth";
import { HostHeading } from '../workspace-components';
import { Button } from "@/app/pages/components/button";
import { routes } from "@/lib/routes";
import { authedApi } from "@/lib/ecotour-api";
import { hostExperienceOptions, type HostExperienceOption } from "@/lib/host-qr-form";
import { HostQrForm } from "./host-qr-form";

export const metadata: Metadata = { title: "Generate Experience QR" };

type Props = PageProps<"/host/qr">;

export default async function HostQrPage({ searchParams }: Props) {
  const session = await auth();
  if (!session?.accessToken) {
    redirect(routes.login);
  }
  const query = await searchParams;
  let experiences: HostExperienceOption[] = [];
  let error = '';
  try {
    const response = await authedApi('/api/v1/me');
    if (!response.ok) error = response.status === 401 ? 'Your web session is no longer accepted by EcoTour. Sign in again.' : `Unable to verify Host permission (HTTP ${response.status}).`;
    else {
      const account = await response.json();
      if (account.role !== 'HOST' || typeof account.id !== 'string') error = 'A Host account is required to generate experience codes.';
      else {
        const catalog = await authedApi('/api/v1/experiences');
        if (!catalog.ok) error = 'Unable to load your experiences. Please try again.';
        else experiences = hostExperienceOptions(await catalog.json(), account.id);
      }
    }
  } catch { error = 'Unable to connect to EcoTour. Please try again.'; }
  const initialExperienceId = typeof query.experienceId === 'string' && experiences.some(item => item.id === query.experienceId) ? query.experienceId : undefined;

  return (
    <main className="host-stack">
      <HostHeading title="Create verification code" />
      {error ? <div className="space-y-4"><p role="alert" className="text-sm text-terracotta">{error}</p><Button href={routes.hostQr} variant="secondary">Retry</Button><Button href={routes.me} variant="secondary">Account</Button></div>
        : experiences.length ? <HostQrForm experiences={experiences} initialExperienceId={initialExperienceId} />
        : <div className="space-y-4"><p>No experiences are assigned to this Host account.</p><Button href={routes.hostQr} variant="secondary">Refresh</Button></div>}
    </main>
  );
}
