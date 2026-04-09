"use server";

import dbConnect from "@/lib/mongodb";
import { isAdminFromCookies } from "@/lib/auth";
import Deposit from "@/models/Deposit";
import Portfolio from "@/models/Portfolio";
import Transaction from "@/models/Transaction";
import User from "@/models/User";
import { notifyEvent } from "@/lib/notifications/service";
import { revalidateFinancialPaths } from "@/lib/revalidate-financial-paths";

export async function approveDeposit(depositId: string) {
    if (!(await isAdminFromCookies())) return;
    await dbConnect();

    const deposit = await Deposit.findById(depositId);
    if (!deposit) return;
    if (!["pending_admin", "pending"].includes(String(deposit.status))) return;

    const amountUsd = Number(deposit.amount || 0);
    const userId = String(deposit.userId);

    const portfolio = await Portfolio.findOne({ userId });
    const userRecord = await User.findById(userId);
    let updatedBalance = amountUsd;
    if (portfolio) {
        portfolio.totalValue += amountUsd;
        portfolio.investedCapital += amountUsd;
        portfolio.unrealizedGain = portfolio.totalValue - portfolio.investedCapital;
        portfolio.lastUpdated = new Date();
        await portfolio.save();
        updatedBalance = Number(portfolio.totalValue || 0);
    } else {
        await Portfolio.create({
            userId,
            totalValue: amountUsd,
            investedCapital: amountUsd,
            unrealizedGain: 0,
            annualizedReturn: 0,
        });
    }

    if (userRecord) {
        userRecord.initialCapital = Math.max(0, Number(userRecord.initialCapital || 0) + amountUsd);
        await userRecord.save();
    }

    await Transaction.create({
        userId,
        refId: `DEP-${String(deposit.txHash || deposit.referenceId || deposit._id).toUpperCase()}`,
        date: new Date(),
        type: "Deposit",
        asset: `${deposit.asset} (${deposit.network})`,
        amount: amountUsd,
        status: "Completed",
        isPositive: true,
    });

    deposit.status = "approved";
    await deposit.save();

    const user = (await User.findById(userId).select("email name").lean()) as unknown as
        | { email?: string; name?: string }
        | null;
    if (user?.email) {
        notifyEvent({
            type: "user_deposit_confirmed",
            user: {
                id: userId,
                name: String(user.name || ""),
                email: String(user.email),
            },
            amountUsd,
            balanceUsd: updatedBalance,
        });
    }

    revalidateFinancialPaths();
}

export async function rejectDeposit(depositId: string) {
    if (!(await isAdminFromCookies())) return;
    await dbConnect();

    const deposit = await Deposit.findById(depositId);
    if (!deposit) return;
    if (!["pending_admin", "pending"].includes(String(deposit.status))) return;

    deposit.status = "rejected";
    await deposit.save();

    const user = (await User.findById(String(deposit.userId)).select("email name").lean()) as unknown as
        | { email?: string; name?: string }
        | null;
    if (user?.email) {
        notifyEvent({
            type: "user_deposit_rejected",
            user: {
                id: String(deposit.userId),
                name: String(user.name || ""),
                email: String(user.email),
            },
            amountUsd: Number(deposit.amount || 0),
        });
    }

    revalidateFinancialPaths();
}
