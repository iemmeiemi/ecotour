import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { auth } from "@/auth";
import { Container } from "@/app/pages/layout/container";
import { PageHeader } from "@/app/pages/layout/page-header";
import { Button } from "@/app/pages/components/button";
import { Input, Select } from "@/app/pages/components/form-controls";
import { publicApi, type MissionListItem } from "@/lib/ecotour-api";
import { routes } from "@/lib/routes";
import { createAdminQr } from "../actions";

export const metadata: Metadata = { title: "Create QR" };

type Props = PageProps<"/qr-codes/new">;

export default async function NewQrPage({ searchParams }: Props) {
  const session = await auth();
  if (!session?.accessToken) {
    redirect(routes.login);
  }
  const query = await searchParams;
  const missionsResponse = await publicApi("/api/v1/missions");
  const missions = missionsResponse.ok ? ((await missionsResponse.json()) as MissionListItem[]) : [];

  return (
    <Container as="main" className="space-y-10 py-10">
      <PageHeader
        eyebrow="Admin"
        title="Create QR"
        description="Select one or more Missions, then choose limited-use or permanent. Permanent QR does not expire."
      />
      {query.error ? <p className="text-sm text-terracotta">Could not create this QR. Check role and fields.</p> : null}
      <form action={createAdminQr} className="max-w-xl space-y-5">
        <fieldset className="space-y-2">
          <legend className="text-xs font-medium uppercase tracking-[0.12em] text-muted">Missions</legend>
          {missions.map((mission) => (
            <label key={mission.id} className="flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" name="missionIds" value={mission.id} />
              {mission.title}
            </label>
          ))}
        </fieldset>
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
