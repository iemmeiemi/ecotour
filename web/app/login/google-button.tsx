import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { signIn } from "@/auth";
import { Button } from "@/app/pages/components/button";

export function GoogleSignInButton() {
  return (
    <form
      action={async () => {
        "use server";
        try {
          await signIn("google", { redirectTo: "/me" });
        } catch (error) {
          if (error instanceof AuthError) {
            redirect(`/login?error=${encodeURIComponent(error.type)}`);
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
