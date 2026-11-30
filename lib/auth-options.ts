// NextAuth configuration. Kept out of app/api/auth/[...nextauth]/route.ts because Next.js
// route files may only export HTTP handlers and route config.
import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { nanoid } from "nanoid";
import prisma from "@/utils/db";

const SESSION_MAX_AGE = 15 * 60; // 15 minutes

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      id: "credentials",
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        try {
          const user = await prisma.user.findFirst({ where: { email: credentials.email } });
          if (user?.password && (await bcrypt.compare(credentials.password, user.password))) {
            return { id: user.id, email: user.email, role: user.role ?? "user" };
          }
        } catch (err: any) {
          throw new Error(err);
        }
        return null;
      },
    }),
    // To enable social sign-in, add providers here (and their env vars), e.g.:
    // GithubProvider({ clientId: process.env.GITHUB_ID!, clientSecret: process.env.GITHUB_SECRET! }),
    // GoogleProvider({ clientId: process.env.GOOGLE_CLIENT_ID!, clientSecret: process.env.GOOGLE_CLIENT_SECRET! }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "credentials") return true;

      // OAuth providers: create the user on first sign-in
      if (account?.provider === "github" || account?.provider === "google") {
        try {
          const existingUser = await prisma.user.findFirst({ where: { email: user.email! } });
          if (!existingUser) {
            await prisma.user.create({
              data: { id: nanoid(), email: user.email!, role: "user", password: null },
            });
          }
          return true;
        } catch (error) {
          console.error("Error in signIn callback:", error);
          return false;
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.id = user.id;
        token.iat = Math.floor(Date.now() / 1000); // issued at
      } else if (token.id) {
        // Re-read the role so admin rights granted/removed in the database apply without signing out
        try {
          const dbUser = await prisma.user.findUnique({ where: { id: token.id }, select: { role: true } });
          if (!dbUser) return {}; // account was deleted
          token.role = dbUser.role ?? "user";
        } catch (error) {
          console.error("Could not refresh user role:", error);
        }
      }
      // Expire tokens after 15 minutes to force re-authentication
      const tokenAge = Math.floor(Date.now() / 1000) - (token.iat as number);
      if (tokenAge > SESSION_MAX_AGE) return {};
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.role = token.role as string;
        session.user.id = token.id as string;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: SESSION_MAX_AGE,
    updateAge: 5 * 60,
  },
  jwt: {
    maxAge: SESSION_MAX_AGE,
  },
  secret: process.env.NEXTAUTH_SECRET,
  debug: process.env.NODE_ENV === "development",
};
