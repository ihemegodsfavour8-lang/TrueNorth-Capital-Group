import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

const SECRET = process.env.NEXTAUTH_SECRET || "fallback-secret-for-development-use-only";
const PUBLIC_ONBOARDING_PATHS = new Set([
    "/onboarding/start",
    "/onboarding/register",
    "/onboarding/verify",
]);

export async function middleware(req: NextRequest) {
    const { pathname } = req.nextUrl;

    const token = await getToken({ req, secret: SECRET });
    const isAuthenticated = !!token;

    const requestHeaders = new Headers(req.headers);
    requestHeaders.set("x-pathname", pathname);

    const next = NextResponse.next({ request: { headers: requestHeaders } });

    if (pathname === "/admin/login") {
        return next;
    }

    if (pathname.startsWith("/admin")) {
        if (!isAuthenticated) {
            const url = req.nextUrl.clone();
            url.pathname = "/admin/login";
            return NextResponse.redirect(url);
        }
        return next;
    }

    if (pathname.startsWith("/dashboard")) {
        if (!isAuthenticated) {
            const url = req.nextUrl.clone();
            url.pathname = "/login";
            return NextResponse.redirect(url);
        }
        return next;
    }

    if (PUBLIC_ONBOARDING_PATHS.has(pathname)) {
        return next;
    }

    if (pathname.startsWith("/onboarding")) {
        if (!isAuthenticated) {
            const url = req.nextUrl.clone();
            url.pathname = "/login";
            return NextResponse.redirect(url);
        }
        return next;
    }

    return next;
}

export const config = {
    matcher: [
        "/admin/:path*",
        "/dashboard/:path*",
        "/onboarding/:path*",
        "/((?!_next/static|_next/image|favicon.ico|api/).*)",
    ],
};
