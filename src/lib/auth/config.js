import CredentialsProvider from "next-auth/providers/credentials";
import { authorizeBuyerCredentials } from "./authorize.js";

/** @type {import("next-auth").NextAuthOptions} */
export const authOptions = {
  secret: process.env.AUTH_SECRET,
  session: { strategy: "jwt" },
  providers: [
    CredentialsProvider({
      name: "Buyer credentials",
      credentials: {
        identifier: { label: "Email or phone", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const auth = await authorizeBuyerCredentials(credentials);
        if (!auth.ok || !auth.data) {
          return null;
        }

        return {
          id: auth.data.id,
          email: auth.data.email,
        };
      },
    }),
  ],
};
