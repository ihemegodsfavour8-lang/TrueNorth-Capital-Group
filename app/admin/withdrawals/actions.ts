"use server";

import { revalidatePath } from "next/cache";
import dbConnect from "@/lib/mongodb";
import { isAdminFromCookies } from "@/lib/auth";
import FundRequest from "@/models/FundRequest";
import Portfolio from "@/models/Portfolio";
import Transaction from "@/models/Transaction";

export async function approveWithdrawal(requestId: string) {
    if (!(await isAdminFromCookies())) return;
    await dbConnect();

    const req = await FundRequest.findById(requestId);
    if (!req) return;
    if (req.action !== "withdraw") return;
    if (req.status !== "pending") return;

    req.status = "approved";
    await req.save();

    revalidatePath("/admin/withdrawals");
}

export async function rejectWithdrawal(requestId: string) {
    if (!(await isAdminFromCookies())) return;
    await dbConnect();

    const req = await FundRequest.findById(requestId);
    if (!req) return;
    if (req.action !== "withdraw") return;
    if (req.status !== "pending") return;

    req.status = "rejected";
    await req.save();

    revalidatePath("/admin/withdrawals");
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
    if (portfolio) {
        const nextTotal = Number(portfolio.totalValue || 0) - amountUsd;
        const nextInvested = Number(portfolio.investedCapital || 0) - amountUsd;
        portfolio.totalValue = nextTotal > 0 ? nextTotal : 0;
        portfolio.investedCapital = nextInvested > 0 ? nextInvested : 0;
        portfolio.unrealizedGain = portfolio.totalValue - portfolio.investedCapital;
        portfolio.lastUpdated = new Date();
        await portfolio.save();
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

    revalidatePath("/admin/withdrawals");
    revalidatePath("/admin/transactions");
    revalidatePath("/dashboard");
}

