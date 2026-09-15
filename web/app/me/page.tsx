import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, signOut } from "@/auth";
import { Container } from "@/app/pages/layout/container";
import { Button } from "@/app/pages/components/button";
import { BaseCard } from "@/app/pages/components/card";
import { routes } from "@/lib/routes";

export const dynamic = "force-dynamic";

export default async function MePage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  return (
    <Container as="main" className="flex flex-1 flex-col justify-center py-16">
      <div className="mx-auto w-full max-w-lg space-y-6">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-terracotta">Account</p>
          <h1 className="mt-2 font-serif text-4xl text-ink">You are signed in</h1>
        </div>
        <BaseCard as="div" className="p-5 text-sm">
          <dl className="space-y-3">
            <div>
              <dt className="text-xs uppercase tracking-[0.12em] text-muted">Name</dt>
              <dd>{session.user.name ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-[0.12em] text-muted">Email</dt>
              <dd>{session.user.email ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-[0.12em] text-muted">Role</dt>
              <dd>{session.user.role ?? session.role ?? "—"}</dd>
            </div>
          </dl>
        </BaseCard>
        <div className="flex flex-wrap gap-3">
          {(session.user.role ?? session.role) === 'HOST' && <Button href="/host">Host workspace</Button>}
          <Button href="/" variant="secondary">
            Discover
          </Button>
          <Button href={routes.scan} variant="secondary">
            Scan QR
          </Button>
          <Button href={routes.qrCodes} variant="secondary">
            QR codes
          </Button>
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/login" });
            }}
          >
            <Button type="submit">Sign out</Button>
          </form>
        </div>
        <Link className="text-sm text-forest underline" href="/passport">
          Open Eco Passport
        </Link>
      </div>
    </Container>
  );
}
