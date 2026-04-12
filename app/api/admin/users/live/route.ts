import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import { isAdminFromCookies } from "@/lib/auth";
import User from "@/models/User";
import Portfolio from "@/models/Portfolio";

export async function GET() {
    if (!(await isAdminFromCookies())) {
        return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    await dbConnect();

    const users = (await User.find({})
        .select("name email role onboardingStatus createdAt suspendedAt initialCapital accountGrowth")
        .sort({ createdAt: -1 })
        .lean()) as unknown as Array<{
        _id: unknown;
        name: string;
        email: string;
        role: "user" | "admin";
        onboardingStatus: "pending_kyc" | "under_review" | "approved" | "rejected";
        createdAt?: Date;
        suspendedAt?: Date | null;
        initialCapital?: number;
        accountGrowth?: number;
    }>;

    const userIds = users.map((u) => String(u._id));

    const portfolios = (await Portfolio.find({ userId: { $in: userIds } })
        .sort({ lastUpdated: -1, _id: -1 })
        .lean()) as unknown as Array<{
        userId: unknown;
        totalValue: number;
        investedCapital: number;
        unrealizedGain: number;
        annualizedReturn: number;
    }>;

    const portfolioByUserId = new Map<
        string,
        {
            totalValue: number;
            investedCapital: number;
            unrealizedGain: number;
            annualizedReturn: number;
        } | null
    >();

    for (const p of portfolios) {
        const id =
            typeof p.userId === "object" && p.userId !== null
                ? String((p.userId as { _id?: unknown })._id || p.userId)
                : String(p.userId);

        if (portfolioByUserId.has(id)) continue;

        portfolioByUserId.set(id, {
            totalValue: Number(p.totalValue || 0),
            investedCapital: Number(p.investedCapital || 0),
            unrealizedGain: Number(p.unrealizedGain || 0),
            annualizedReturn: Number(p.annualizedReturn || 0),
        });
    }

    const rows = users.map((u) => ({
        _id: String(u._id),
        name: u.name,
        email: u.email,
        role: u.role,
        onboardingStatus: u.onboardingStatus,
        createdAt: u.createdAt ? u.createdAt.toISOString() : undefined,
        suspendedAt: u.suspendedAt ? u.suspendedAt.toISOString() : null,
        initialCapital: Number(u.initialCapital ?? 0),
        accountGrowth: Number(u.accountGrowth ?? 0),
        portfolio: portfolioByUserId.get(String(u._id)) ?? null,
    }));

    return NextResponse.json(rows);
}