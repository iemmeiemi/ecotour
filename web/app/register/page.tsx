import Link from "next/link";
import { signIn } from "@/auth";
import { GoogleSignInButton } from "../login/google-button";
import { Container } from "@/app/pages/layout/container";
import { Button } from "@/app/pages/components/button";
import { Input } from "@/app/pages/components/form-controls";

const apiUrl = process.env.ECOTOUR_API_URL ?? "http://localhost:8080";

export default function RegisterPage() {
  async function register(formData: FormData) {
    "use server";
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");
    const displayName = String(formData.get("displayName") ?? "");
    const response = await fetch(`${apiUrl}/api/v1/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, displayName }),
    });
    if (!response.ok) {
      throw new Error("Registration failed");
    }
    await signIn("credentials", {
      email,
      password,
      redirectTo: "/me",
    });
  }

  return (
    <Container as="main" className="flex flex-1 flex-col justify-center py-16">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-terracotta">EcoTour</p>
          <h1 className="mt-2 font-serif text-4xl text-ink">Create account</h1>
        </div>
        <GoogleSignInButton />
        <form action={register} className="flex flex-col gap-4">
          <Input label="Display name" name="displayName" required autoComplete="name" />
          <Input label="Email" name="email" type="email" required autoComplete="email" />
          <Input label="Password" name="password" type="password" required autoComplete="new-password" />
          <Button type="submit">Register</Button>
        </form>
        <p className="text-sm text-muted">
          Already have an account?{" "}
          <Link className="font-medium text-forest underline" href="/login">
            Sign in
          </Link>
        </p>
      </div>
    </Container>
  );
}
