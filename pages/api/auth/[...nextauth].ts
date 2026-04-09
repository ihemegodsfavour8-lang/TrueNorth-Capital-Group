import NextAuth, { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";

export const authOptions: NextAuthOptions = {
    providers: [
        CredentialsProvider({
            name: "Credentials",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials) {
                if (!credentials?.email || !credentials?.password) {
                    throw new Error("Invalid credentials");
                }

                const email = String(credentials.email).toLowerCase().trim();
                await dbConnect();

                const user = await User.findOne({ email }).select("+password loginOtp suspendedAt");

                if (!user) {
                    throw new Error("No user found with this email");
                }

                if (user.suspendedAt) {
                    throw new Error("Account suspended");
                }

                const isPasswordMatch = await bcrypt.compare(
                    credentials.password,
                    user.password
                );

                if (!isPasswordMatch) {
                    throw new Error("Incorrect password");
                }

                const verifiedAt = user.loginOtp?.verifiedAt;
                const expiresAt = user.loginOtp?.expiresAt;
                if (!verifiedAt || !expiresAt) {
                    throw new Error("OTP required");
                }
                const now = Date.now();
                if (expiresAt.getTime() < now) {
                    throw new Error("OTP expired");
                }
                if (now - verifiedAt.getTime() > 10 * 60 * 1000) {
                    throw new Error("OTP expired");
                }

                return {
                    id: user._id.toString(),
                    name: user.name,
                    email: user.email,
                    role: user.role as string,
                };
            },
        }),
    ],
    session: {
        strategy: "jwt",
        maxAge: 30 * 24 * 60 * 60, // 30 Days
    },
    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.id = user.id;
                token.name = user.name;
                token.email = user.email;
                token.role = (user as typeof user & { role?: string }).role;
            }
            return token;
        },
        async session({ session, token }) {
            if (token && session.user) {
                (session.user as typeof session.user & { id?: string }).id = token.id as string;
                session.user.name = token.name;
                session.user.email = token.email;
            }
            return session;
        },
    },
    pages: {
        signIn: "/login",
    },
    secret: process.env.NEXTAUTH_SECRET || "fallback-secret-for-development-use-only",
};

export default NextAuth(authOptions);
