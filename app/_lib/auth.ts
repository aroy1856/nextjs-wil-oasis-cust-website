import NextAuth, { NextAuthConfig, Session } from "next-auth";
import Google from "next-auth/providers/google";
import { NextRequest } from "next/server";
import { createGuest, getGuest } from "./data-service";

const authConfig: NextAuthConfig = {
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
  ],
  callbacks: {
    authorized({ auth }: { request: NextRequest; auth: Session | null }) {
      return auth?.user ? true : false;
    },
    async signIn({ user }) {
      try {
        const existingGuest = await getGuest(user.email as string);

        if (!existingGuest)
          await createGuest({
            email: user.email as string,
            fullName: user.name as string,
          });

        return true;
      } catch {
        return false;
      }
    },
    async session({ session }) {
      const guest = await getGuest(session.user.email as string);
      session.user.guestId = guest?.id;
      // console.log(session);

      return session;
    },
  },

  pages: {
    signIn: "/login",
  },
};

export const {
  auth,
  signIn,
  signOut,
  handlers: { GET, POST },
} = NextAuth(authConfig);
