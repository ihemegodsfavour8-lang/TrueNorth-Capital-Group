"use server";

import dbConnect from "@/lib/mongodb";
import { isAdminFromCookies } from "@/lib/auth";
import FundRequest from "@/models/FundRequest";
import Portfolio from "@/models/Portfolio";
import Transaction from "@/models/Transaction";
import User from "@/models/User";
import { notifyEvent } from "@/lib/notifications/service";
import { revalidateFinancialPaths } from "@/lib/revalidate-financial-paths";

export async function approveWithdrawal(requestId: string) {
    if (!(await isAdminFromCookies())) return;
    await dbConnect();

    const req = await FundRequest.findById(requestId);
    if (!req) return;
    if (req.action !== "withdraw") return;
    if (req.status !== "pending") return;

    req.status = "approved";
    await req.save();

    const user = (await User.findById(String(req.userId)).select("email name").lean()) as unknown as
        | { email?: string; name?: string }
        | null;
    if (user?.email) {
        notifyEvent({
            type: "user_withdrawal_approved",
            user: {
                id: String(req.userId),
                name: String(user.name || ""),
                email: String(user.email),
            },
            amountUsd: Number(req.amountUsd || 0),
        });
    }

    revalidateFinancialPaths();
}

export async function rejectWithdrawal(requestId: string, reason?: string) {
    if (!(await isAdminFromCookies())) return;
    await dbConnect();

    const req = await FundRequest.findById(requestId);
    if (!req) return;
    if (req.action !== "withdraw") return;
    if (req.status !== "pending") return;

    req.status = "rejected";
    await req.save();

    const user = (await User.findById(String(req.userId)).select("email name").lean()) as unknown as
        | { email?: string; name?: string }
        | null;
    if (user?.email) {
        notifyEvent({
            type: "user_withdrawal_rejected",
            user: {
                id: String(req.userId),
                name: String(user.name || ""),
                email: String(user.email),
            },
            amountUsd: Number(req.amountUsd || 0),
            reason: reason || "Request did not pass manual review.",
        });
    }

    revalidateFinancialPaths();
}

export async function completeWithdrawal(requestId: string) {
    if (!(await isAdminFromCookies())) return;
    await dbConnect();

    const req = await FundRequest.findById(requestId);
    if (!req) return;
    if (req.action !== "withdraw") return;
    if (req.status !== "approved") return;

    const amountUsd = Number(req.amountUsd || 0);
    if (!Number.isFinite(amountUsd) || amountUsd <= 0) return;

    const userId = String(req.userId);

    const portfolio = await Portfolio.findOne({ userId });
    const userRecord = await User.findById(userId);
    if (portfolio) {
        const nextTotal = Number(portfolio.totalValue || 0) - amountUsd;
        const nextInvested = Number(portfolio.investedCapital || 0) - amountUsd;
        portfolio.totalValue = nextTotal > 0 ? nextTotal : 0;
        portfolio.investedCapital = nextInvested > 0 ? nextInvested : 0;
        portfolio.unrealizedGain = portfolio.totalValue - portfolio.investedCapital;
        portfolio.lastUpdated = new Date();
        await portfolio.save();
    }

    if (userRecord) {
        userRecord.initialCapital = Math.max(0, Number(userRecord.initialCapital || 0) - amountUsd);
        await userRecord.save();
    }

    await Transaction.create({
        userId,
        refId: `WD-${String(req.referenceId || req._id).toUpperCase()}`,
        date: new Date(),
        type: "Withdrawal",
        asset: "USD",
        amount: amountUsd,
        status: "Completed",
        isPositive: false,
    });

    req.status = "completed";
    await req.save();

    const user = (await User.findById(userId).select("email name").lean()) as unknown as
        | { email?: string; name?: string }
        | null;
    if (user?.email) {
        notifyEvent({
            type: "user_withdrawal_completed",
            user: {
                id: userId,
                name: String(user.name || ""),
                email: String(user.email),
            },
            amountUsd,
        });
    }

    revalidateFinancialPaths();
}
