import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import dbConnect from "@/lib/mongodb";
import PortfolioConfig from "@/models/PortfolioConfig";
import { DEFAULT_GLOBAL_PROFIT_RATE, DEFAULT_TARGET_ALLOCATION, type AssetId } from "@/lib/portfolio/engine";

const ASSET_IDS: AssetId[] = ["stocks", "bonds", "crypto", "reits", "gold"];

function parseTargetAllocation(value: unknown): Record<AssetId, number> | null {
    if (!value || typeof value !== "object") return null;

    const input = value as Partial<Record<AssetId, unknown>>;
    const allocation = {} as Record<AssetId, number>;
    for (const asset of ASSET_IDS) {
        const weight = Number(input[asset]);
        if (!Number.isFinite(weight) || weight < 0) return null;
        allocation[asset] = weight;
    }

    const total = ASSET_IDS.reduce((sum, asset) => sum + allocation[asset], 0);
    return Math.abs(total - 1) <= 0.0001 ? allocation : null;
}

export async function POST(req: NextRequest) {
    const token = await getToken({ req });
    if (!token || token.role !== "admin") {
        return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const body = await req.json().catch(() => ({})) as {
        rate?: unknown;
        targetAllocation?: unknown;
    };

    const $set: {
        globalProfitRate?: number;
        targetAllocation?: Record<AssetId, number>;
    } = {};

    if (body.rate !== undefined) {
        const rate = Number(body.rate);
        if (!Number.isFinite(rate) || rate < -1 || rate > 10) {
            return NextResponse.json(
                { message: "rate must be a finite number between -1 and 10" },
                { status: 400 }
            );
        }
        $set.globalProfitRate = rate;
    }

    if (body.targetAllocation !== undefined) {
        const targetAllocation = parseTargetAllocation(body.targetAllocation);
        if (!targetAllocation) {
            return NextResponse.json(
                { message: "targetAllocation must include all assets and sum to 1" },
                { status: 400 }
            );
        }
        $set.targetAllocation = targetAllocation;
    }

    if (Object.keys($set).length === 0) {
        return NextResponse.json({ message: "rate or targetAllocation is required" }, { status: 400 });
    }

    await dbConnect();
    const config = await PortfolioConfig.findOneAndUpdate(
        {},
        { $set },
        { upsert: true, new: true }
    );

    return NextResponse.json({
        globalProfitRate: config.globalProfitRate,
        targetAllocation: config.targetAllocation,
    });
}

export async function GET(req: NextRequest) {
    const token = await getToken({ req });
    if (!token || token.role !== "admin") {
        return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    await dbConnect();
    const config = await PortfolioConfig.findOne({}).lean() as {
        globalProfitRate?: number;
        targetAllocation?: object;
    } | null;

    return NextResponse.json({
        globalProfitRate: config?.globalProfitRate ?? DEFAULT_GLOBAL_PROFIT_RATE,
        targetAllocation: config?.targetAllocation ?? DEFAULT_TARGET_ALLOCATION,
    });
}
