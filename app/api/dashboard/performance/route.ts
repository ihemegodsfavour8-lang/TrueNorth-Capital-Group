import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Portfolio from "@/models/Portfolio";
import { getAuthUserIdFromCookies } from "@/lib/auth";

export async function GET() {
    const userId = await getAuthUserIdFromCookies();
    if (!userId) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const portfolio = await Portfolio.findOne({ userId }).lean();
    if (!portfolio) {
        return NextResponse.json(
            {
                totalValue: 0,
                investedCapital: 0,
                unrealizedGain: 0,
                annualizedReturn: 0,
                returnSinceInceptionPct: 0,
            },
            { status: 200 }
        );
    }

    const totalValue = Number(portfolio.totalValue || 0);
    const investedCapital = Number(portfolio.investedCapital || 0);
    const unrealizedGain = Number(portfolio.unrealizedGain || 0);
    const annualizedReturn = Number(portfolio.annualizedReturn || 0);
    const returnSinceInceptionPct =
        investedCapital > 0 ? ((totalValue - investedCapital) / investedCapital) * 100 : 0;

    return NextResponse.json({
        totalValue,
        investedCapital,
        unrealizedGain,
        annualizedReturn,
        returnSinceInceptionPct,
    });
}

