import { NextResponse } from "next/server";
import { decode } from "next-auth/jwt";
import { cookies } from "next/headers";
import dbConnect from "@/lib/mongodb";
import Portfolio from "@/models/Portfolio";

export async function GET() {
    try {
        const cookieStore = await cookies();
        const tokenValue = 
            cookieStore.get("next-auth.session-token")?.value || 
            cookieStore.get("__Secure-next-auth.session-token")?.value;

        if (!tokenValue) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        const secret = process.env.NEXTAUTH_SECRET || "fallback-secret-for-development-use-only";
        const decoded = await decode({
            token: tokenValue,
            secret,
        });

        if (!decoded || !decoded.id) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        await dbConnect();

        const userId = decoded.id as string;
        const portfolio = await Portfolio.findOneAndUpdate(
            { userId },
            {
                $setOnInsert: {
                    userId,
                    totalValue: 0,
                    investedCapital: 0,
                    unrealizedGain: 0,
                    annualizedReturn: 0,
                    managerUpdate: { updates: [] },
                    allocations: [],
                    lastUpdated: new Date(),
                },
            },
            { upsert: true, new: true }
        ).lean();

        return NextResponse.json(portfolio);
    } catch (error: unknown) {
        console.error("Dashboard overview API error:", error);
        return NextResponse.json(
            { message: "Internal server error" },
            { status: 500 }
        );
    }
}
