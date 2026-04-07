import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

const SECRET = process.env.NEXTAUTH_SECRET || "fallback-secret-for-development-use-only";

export async function middleware(req: NextRequest) {
    const { pathname } = req.nextUrl;

    // Decode the JWT (no DB call — pure cookie/JWT)
    const token = await getToken({ req, secret: SECRET });
    const isAuthenticated = !!token;

    // ── Always forward the pathname as a request header ────────────────────
    // This lets Server Component layouts detect the current path.
    const requestHeaders = new Headers(req.headers);
    requestHeaders.set("x-pathname", pathname);

    const next = NextResponse.next({ request: { headers: requestHeaders } });

    // ── Admin login page ───────────────────────────────────────────────────
    // Always accessible — the page itself handles already-authed users.
    if (pathname === "/admin/login") {
        return next;
    }

    // ── Protected admin routes ─────────────────────────────────────────────
    if (pathname.startsWith("/admin")) {
        if (!isAuthenticated) {
            const url = req.nextUrl.clone();
            url.pathname = "/admin/login";
            return NextResponse.redirect(url);
        }
        return next;
    }

    // ── Protected dashboard routes ─────────────────────────────────────────
    if (pathname.startsWith("/dashboard")) {
        if (!isAuthenticated) {
            const url = req.nextUrl.clone();
            url.pathname = "/login";
            return NextResponse.redirect(url);
        }
        return next;
    }

    // ── Protected onboarding routes ────────────────────────────────────────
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
        // Match admin, dashboard, and onboarding routes
        "/admin/:path*",
        "/dashboard/:path*",
        "/onboarding/:path*",
        // Exclude static files, API routes, and Next.js internals
        "/((?!_next/static|_next/image|favicon.ico|api/).*)",
    ],
};
