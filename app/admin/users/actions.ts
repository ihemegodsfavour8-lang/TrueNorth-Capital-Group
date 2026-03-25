"use server";

import crypto from "crypto";
import { revalidatePath } from "next/cache";
import dbConnect from "@/lib/mongodb";
import { isAdminFromCookies } from "@/lib/auth";
import User from "@/models/User";
import Portfolio from "@/models/Portfolio";
import Transaction from "@/models/Transaction";
import Deposit from "@/models/Deposit";
import FundRequest from "@/models/FundRequest";
import Holding from "@/models/Holding";
import KycDocument from "@/models/KycDocument";
import { notifyUserAccountDeleted, notifyUserAccountSuspension } from "@/lib/notificationService";

export async function updateUserRole(userId: string, role: "user" | "admin") {
    if (!(await isAdminFromCookies())) return;
    await dbConnect();
    await User.findByIdAndUpdate(userId, { role });
    revalidatePath("/admin/users");
}

export async function updateUserOnboardingStatus(
    userId: string,
    onboardingStatus: "pending_kyc" | "under_review" | "approved" | "rejected"
) {
    if (!(await isAdminFromCookies())) return;
    await dbConnect();
    await User.findByIdAndUpdate(userId, { onboardingStatus });
    revalidatePath("/admin/users");
    revalidatePath("/admin/kyc");
}

export async function setUserPortfolioBalances(params: {
    userId: string;
    totalValue: number;
    investedCapital: number;
    unrealizedGain: number;
    annualizedReturn: number;
}) {
    if (!(await isAdminFromCookies())) return;
    await dbConnect();

    await Portfolio.findOneAndUpdate(
        { userId: params.userId },
        {
            userId: params.userId,
            totalValue: params.totalValue,
            investedCapital: params.investedCapital,
            unrealizedGain: params.unrealizedGain,
            annualizedReturn: params.annualizedReturn,
            lastUpdated: new Date(),
        },
        { upsert: true }
    );

    revalidatePath("/admin/users");
    revalidatePath("/dashboard");
}

export async function createAdminAdjustment(params: { userId: string; amountUsd: number; memo: string }) {
    if (!(await isAdminFromCookies())) return;
    await dbConnect();

    const amountUsd = Number(params.amountUsd);
    if (!Number.isFinite(amountUsd) || amountUsd === 0) return;

    const portfolio = await Portfolio.findOne({ userId: params.userId });
    if (portfolio) {
        portfolio.totalValue += amountUsd;
        portfolio.investedCapital += amountUsd;
        portfolio.unrealizedGain = portfolio.totalValue - portfolio.investedCapital;
        portfolio.lastUpdated = new Date();
        await portfolio.save();
    } else {
        await Portfolio.create({
            userId: params.userId,
            totalValue: amountUsd,
            investedCapital: amountUsd,
            unrealizedGain: 0,
            annualizedReturn: 0,
        });
    }

    await Transaction.create({
        userId: params.userId,
        refId: `ADMIN-${crypto.randomUUID()}`,
        date: new Date(),
        type: "Admin Adjustment",
        asset: params.memo || "Balance Adjustment",
        amount: Math.abs(amountUsd),
        status: "Completed",
        isPositive: amountUsd > 0,
    });

    revalidatePath("/admin/users");
    revalidatePath("/admin/transactions");
    revalidatePath("/dashboard");
}

export async function setUserSuspended(userId: string, suspended: boolean) {
    if (!(await isAdminFromCookies())) return;
    await dbConnect();
    const user = (await User.findByIdAndUpdate(
        userId,
        { suspendedAt: suspended ? new Date() : null },
        { new: true }
    )
        .select("email name")
        .lean()) as unknown as { email?: string; name?: string } | null;
    if (user?.email) {
        notifyUserAccountSuspension({
            user: { email: String(user.email), name: user.name },
            suspended,
        }).catch(() => null);
    }
    revalidatePath("/admin/users");
}

export async function deleteUserAccount(params: { userId: string; confirm: string }) {
    if (!(await isAdminFromCookies())) return;
    if (params.confirm !== "DELETE") return;

    await dbConnect();

    const user = (await User.findById(params.userId).select("role email name").lean()) as unknown as
        | { role: "user" | "admin"; email?: string; name?: string }
        | null;
    if (!user) return;
    if (user.role === "admin") return;

    await Promise.all([
        Portfolio.deleteOne({ userId: params.userId }),
        Transaction.deleteMany({ userId: params.userId }),
        Deposit.deleteMany({ userId: params.userId }),
        FundRequest.deleteMany({ userId: params.userId }),
        Holding.deleteMany({ userId: params.userId }),
        KycDocument.deleteMany({ userId: params.userId }),
    ]);

    await User.deleteOne({ _id: params.userId });

    if (user.email) {
        notifyUserAccountDeleted({
            user: { email: String(user.email), name: user.name },
        }).catch(() => null);
    }

    revalidatePath("/admin/users");
    revalidatePath("/admin/transactions");
    revalidatePath("/admin/kyc");
}
