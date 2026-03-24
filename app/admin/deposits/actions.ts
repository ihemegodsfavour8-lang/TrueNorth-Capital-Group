"use server";

import { revalidatePath } from "next/cache";
import dbConnect from "@/lib/mongodb";
import { isAdminFromCookies } from "@/lib/auth";
import Deposit from "@/models/Deposit";
import Portfolio from "@/models/Portfolio";
import Transaction from "@/models/Transaction";

export async function approveDeposit(depositId: string) {
    if (!(await isAdminFromCookies())) return;
    await dbConnect();

    const deposit = await Deposit.findById(depositId);
    if (!deposit) return;
    if (deposit.status !== "pending_admin") return;

    const amountUsd = Number(deposit.amount || 0);
    const userId = String(deposit.userId);

    const portfolio = await Portfolio.findOne({ userId });
    if (portfolio) {
        portfolio.totalValue += amountUsd;
        portfolio.investedCapital += amountUsd;
        portfolio.unrealizedGain = portfolio.totalValue - portfolio.investedCapital;
        portfolio.lastUpdated = new Date();
        await portfolio.save();
    } else {
        await Portfolio.create({
            userId,
            totalValue: amountUsd,
            investedCapital: amountUsd,
            unrealizedGain: 0,
            annualizedReturn: 0,
        });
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

    revalidatePath("/admin/deposits");
    revalidatePath("/admin/transactions");
    revalidatePath("/dashboard");
}

export async function rejectDeposit(depositId: string) {
    if (!(await isAdminFromCookies())) return;
    await dbConnect();

    const deposit = await Deposit.findById(depositId);
    if (!deposit) return;
    if (deposit.status !== "pending_admin") return;

    deposit.status = "rejected";
    await deposit.save();

    revalidatePath("/admin/deposits");
}
