import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { auth } from "@/auth";
import { Container } from "@/app/pages/layout/container";
import { PageHeader } from "@/app/pages/layout/page-header";
import { Button } from "@/app/pages/components/button";
import { Input, Select } from "@/app/pages/components/form-controls";
import { routes } from "@/lib/routes";
import { createHostQr } from "@/app/qr-codes/actions";

export const metadata: Metadata = { title: "Generate Experience QR" };

const SEED_EXPERIENCE_ID = "e5555555-5555-4555-8555-555555555555";

type Props = PageProps<"/host/qr">;

export default async function HostQrPage({ searchParams }: Props) {
  const session = await auth();
  if (!session?.accessToken) {
    redirect(routes.login);
  }
  const query = await searchParams;

  return (
    <Container as="main" className="space-y-10 py-10">
      <PageHeader
        eyebrow="Host"
        title="Generate QR from Experience"
        description="You do not select a Mission. EcoTour uses the Mission already attached to this Experience."
      />
      {query.error ? (
        <p className="text-sm text-terracotta">Could not generate. Sign in as the Experience host.</p>
      ) : null}
      <form action={createHostQr} className="max-w-xl space-y-5">
        <Input
          label="Experience ID"
          name="experienceId"
          defaultValue={typeof query.experienceId === "string" ? query.experienceId : SEED_EXPERIENCE_ID}
          required
        />
        <Select
          label="Type"
          name="type"
          options={[
            { value: "LIMITED_USE", label: "Limited use" },
            { value: "PERMANENT", label: "Permanent" },
          ]}
        />
        <Input label="Scan limit (limited use)" name="scanLimit" type="number" defaultValue="10" />
        <Input label="Expires at (limited use, optional)" name="expiresAt" type="datetime-local" />
        <Button type="submit">Generate</Button>
      </form>
    </Container>
  );
}
