import Link from "next/link";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { signIn } from "@/auth";
import { loginErrorMessage } from "./auth-error";
import { GoogleSignInButton } from "./google-button";
import { Container } from "@/app/pages/layout/container";
import { Button } from "@/app/pages/components/button";
import { Input } from "@/app/pages/components/form-controls";
import { Divider } from "@/app/pages/components/divider";
import { authReturnTo } from '@/lib/auth-return-to';

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const params = await searchParams;
  const message = loginErrorMessage(params.error);
  const returnTo = authReturnTo(params.callbackUrl);

  async function login(formData: FormData) {
    "use server";
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");
    try {
      await signIn("credentials", {
        email,
        password,
        redirectTo: returnTo,
      });
    } catch (error) {
      if (error instanceof AuthError) {
        redirect(`/login?error=${encodeURIComponent(error.type)}&callbackUrl=${encodeURIComponent(returnTo)}`);
      }
      throw error;
    }
  }

  return (
    <Container as="main" className="flex flex-1 flex-col justify-center py-16">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-terracotta">EcoTour</p>
          <h1 className="mt-2 font-serif text-4xl text-ink">Sign in</h1>
          <p className="mt-2 text-sm text-muted">
            Use your EcoTour account or Google. Google is verified by the Spring API, not Firebase.
          </p>
        </div>
        {message ? (
          <p role="alert" className="rounded-xl border border-terracotta/30 bg-cream-soft px-4 py-3 text-sm text-ink">
            {message}
          </p>
        ) : null}
        <GoogleSignInButton returnTo={returnTo} />
        <div className="flex items-center gap-3 text-xs uppercase tracking-wide text-muted">
          <Divider className="flex-1" />
          or email
          <Divider className="flex-1" />
        </div>
        <form action={login} className="flex flex-col gap-4">
          <Input label="Email" name="email" type="email" required autoComplete="email" />
          <Input label="Password" name="password" type="password" required autoComplete="current-password" />
          <Button type="submit">Sign in</Button>
        </form>
        <p className="text-sm text-muted">
          No account?{" "}
          <Link className="font-medium text-forest underline" href="/register">
            Register
          </Link>
        </p>
      </div>
    </Container>
  );
}
