import { NextResponse } from "next/server";
import { decode } from "next-auth/jwt";
import { cookies } from "next/headers";
import { buildPortfolioSnapshot } from "@/lib/portfolio/buildSnapshot";

export async function GET() {
    try {
        const cookieStore = await cookies();
        const tokenValue =
            cookieStore.get("next-auth.session-token")?.value ||
            cookieStore.get("__Secure-next-auth.session-token")?.value;

        if (!tokenValue) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        const secret =
            process.env.NEXTAUTH_SECRET || "fallback-secret-for-development-use-only";
        const decoded = await decode({ token: tokenValue, secret });

        if (!decoded?.id) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        const userId = String(decoded.id);
        const { holdings } = await buildPortfolioSnapshot(userId);

        return NextResponse.json(holdings, { status: 200 });
    } catch (error) {
        console.error("Dashboard holdings API error:", error);
        return NextResponse.json(
            { message: error instanceof Error ? error.message : "Failed to fetch holdings." },
            { status: 500 }
        );
    }
}