import { setDefaultResultOrder } from "node:dns";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";

setDefaultResultOrder("ipv4first");

const apiUrl = process.env.ECOTOUR_API_URL ?? "http://localhost:8080";

type EcoTourAuth = {
  accessToken: string;
  user: {
    id: string;
    email: string;
    displayName: string;
    role: string;
  };
};

async function loginWithGoogleIdToken(idToken: string): Promise<EcoTourAuth> {
  const response = await fetch(`${apiUrl}/api/v1/auth/google`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken }),
  });
  if (!response.ok) {
    throw new Error("Google sign-in was rejected by EcoTour");
  }
  return response.json() as Promise<EcoTourAuth>;
}

async function loginWithPassword(email: string, password: string): Promise<EcoTourAuth | null> {
  const response = await fetch(`${apiUrl}/api/v1/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!response.ok) {
    return null;
  }
  return response.json() as Promise<EcoTourAuth>;
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  trustHost: true,
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
      authorization: {
        url: "https://accounts.google.com/o/oauth2/v2/auth",
        params: { scope: "openid email profile" },
      },
    }),
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        const email = String(credentials.email ?? "");
        const password = String(credentials.password ?? "");
        if (!email || !password) {
          return null;
        }
        const result = await loginWithPassword(email, password);
        if (!result) {
          return null;
        }
        return {
          id: result.user.id,
          email: result.user.email,
          name: result.user.displayName,
          accessToken: result.accessToken,
          role: result.user.role,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, account, user }) {
      if (account?.provider === "google" && account.id_token) {
        const result = await loginWithGoogleIdToken(account.id_token);
        token.accessToken = result.accessToken;
        token.userId = result.user.id;
        token.name = result.user.displayName;
        token.email = result.user.email;
        token.role = result.user.role;
      }
      if (user && "accessToken" in user && user.accessToken) {
        token.accessToken = user.accessToken;
        token.userId = user.id;
        token.role = "role" in user ? String(user.role ?? "") : token.role;
      }
      return token;
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken as string | undefined;
      session.role = token.role as string | undefined;
      if (session.user) {
        session.user.id = token.userId ? String(token.userId) : (session.user.id ?? "");
        session.user.role = token.role ? String(token.role) : session.user.role;
      }
      return session;
    },
  },
});
