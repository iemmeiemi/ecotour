import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { signIn } from "@/auth";
import { Button } from "@/app/pages/components/button";
import { authReturnTo } from '@/lib/auth-return-to';

export function GoogleSignInButton({ returnTo = '/me' }: { returnTo?: string }) {
  return (
    <form
      action={async () => {
        "use server";
        try {
          await signIn("google", { redirectTo: authReturnTo(returnTo) });
        } catch (error) {
          if (error instanceof AuthError) {
            redirect(`/login?error=${encodeURIComponent(error.type)}&callbackUrl=${encodeURIComponent(authReturnTo(returnTo))}`);
          }
          throw error;
        }
      }}
    >
      <Button type="submit" variant="secondary" className="w-full">
        Continue with Google
      </Button>
    </form>
  );
}
