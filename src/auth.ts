import NextAuth from "next-auth";
import bcrypt from "bcryptjs";
import Credentials from "next-auth/providers/credentials";
import { dbConnect } from "./lib/dbConnect";
import { User } from "./app/(backend)/models/user.models";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        email: {
          type: "email",
          label: "Email",
          placeholder: "Enter your email",
        },
        password: {
          type: "password",
          label: "Password",
          placeholder: "*****",
        },
      },

      async authorize(credentials) {
        await dbConnect();

        const email = credentials.email as string;
        const password = credentials.password as string;

        if (!email || !password) {
          throw new Error("These fields are required.");
        }

        const existUser = await User.findOne({ email });
        if (!existUser) {
          throw new Error("User does not exist.");
        }

        const isPasswordMatching = await bcrypt.compare(
          password,
          existUser.password,
        );
        if (!isPasswordMatching) {
          throw new Error("Invalid email or password.");
        }

        return {
          id: existUser._id.toString(),
          name: existUser.name,
          email: existUser.email,
          role: existUser.role,
        };
      },
    }),
  ],

  callbacks: {
    // insert user data into token here
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.name = user.name;
        token.email = user.email;
        token.role = user.role;
      }

      return token;
    },

    session({ session, token }) {
      session.user.id = token.id as string;
      session.user.name = token.name as string;
      session.user.email = token.email as string;
      session.user.role = token.role as string;

      return session;
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 10 * 24 * 60 * 60 * 1000,
  },
  secret: process.env.AUTH_SECRET,
});
