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
        const { snapshot, savedPortfolio } = await buildPortfolioSnapshot(userId);

        const totalValue = Number(snapshot.totalValue || 0);
        const unrealizedGain = savedPortfolio
            ? Number(savedPortfolio.unrealizedGain || 0)
            : 0;

        const investedCapital = totalValue - unrealizedGain;
        const annualizedReturn = savedPortfolio
            ? Number(savedPortfolio.annualizedReturn || 0)
            : Number(snapshot.userGrowth || 0) * 100;

        const returnSinceInceptionPct = annualizedReturn;

        return NextResponse.json(
            {
                totalValue,
                investedCapital,
                unrealizedGain,
                annualizedReturn,
                returnSinceInceptionPct,
            },
            { status: 200 }
        );
    } catch (error: unknown) {
        console.error("Dashboard performance API error:", error);
        return NextResponse.json(
            { message: error instanceof Error ? error.message : "Internal server error" },
            { status: 500 }
        );
    }
}