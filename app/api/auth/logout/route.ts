import { NextResponse } from "next/server";

const AUTH_COOKIE_NAMES = [
    "next-auth.session-token",
    "__Secure-next-auth.session-token",
    "next-auth.callback-url",
    "__Secure-next-auth.callback-url",
    "next-auth.csrf-token",
    "__Host-next-auth.csrf-token",
    "next-auth.pkce.code_verifier",
    "__Secure-next-auth.pkce.code_verifier",
    "next-auth.state",
    "__Secure-next-auth.state",
    "next-auth.nonce",
    "__Secure-next-auth.nonce",
] as const;

export async function POST() {
    const response = NextResponse.json({ message: "Logged out" }, { status: 200 });

    for (const name of AUTH_COOKIE_NAMES) {
        response.cookies.set({
            name,
            value: "",
            expires: new Date(0),
            path: "/",
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production",
        });
    }

    return response;
}
