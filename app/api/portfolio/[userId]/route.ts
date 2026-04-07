import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import PortfolioConfig from "@/models/PortfolioConfig";
import {
    computePortfolioSnapshot,
    DEFAULT_GLOBAL_PROFIT_RATE,
    DEFAULT_TARGET_ALLOCATION,
    type AssetId,
} from "@/lib/portfolio/engine";

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ userId: string }> }
) {
    const token = await getToken({ req });
    if (!token) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const requesterId = String(token.id ?? token.sub ?? "");
    const { userId: targetUserId } = await params;

    if (requesterId !== targetUserId && token.role !== "admin") {
        return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    await dbConnect();

    const user = await User.findById(targetUserId)
        .select("name email initialCapital accountGrowth onboardingStatus")
        .lean() as {
            _id: unknown;
            name: string;
            email: string;
            initialCapital?: number;
            accountGrowth?: number;
            onboardingStatus: string;
        } | null;

    if (!user) {
        return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    const config = await PortfolioConfig.findOne({}).lean() as {
        globalProfitRate?: number;
        targetAllocation?: Partial<Record<AssetId, number>>;
    } | null;

    const globalProfitRate = config?.globalProfitRate ?? DEFAULT_GLOBAL_PROFIT_RATE;
    const targetAllocation: Record<AssetId, number> = {
        stocks: config?.targetAllocation?.stocks ?? DEFAULT_TARGET_ALLOCATION.stocks,
        bonds: config?.targetAllocation?.bonds ?? DEFAULT_TARGET_ALLOCATION.bonds,
        crypto: config?.targetAllocation?.crypto ?? DEFAULT_TARGET_ALLOCATION.crypto,
        reits: config?.targetAllocation?.reits ?? DEFAULT_TARGET_ALLOCATION.reits,
        gold: config?.targetAllocation?.gold ?? DEFAULT_TARGET_ALLOCATION.gold,
    };

    const snapshot = computePortfolioSnapshot({
        userId: targetUserId,
        initialCapital: user.initialCapital ?? 0,
        accountGrowth: user.accountGrowth ?? 0,
        globalProfitRate,
        targetAllocation,
    });

    return NextResponse.json(snapshot);
}
