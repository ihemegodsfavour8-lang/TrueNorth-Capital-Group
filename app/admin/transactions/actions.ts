"use server";

import crypto from "crypto";
import { revalidatePath } from "next/cache";
import dbConnect from "@/lib/mongodb";
import { isAdminFromCookies } from "@/lib/auth";
import Transaction from "@/models/Transaction";
import Portfolio from "@/models/Portfolio";

export async function adminCreateTransaction(params: {
    userId: string;
    type: string;
    asset: string;
    amountUsd: number;
    isPositive: boolean;
}) {
    if (!(await isAdminFromCookies())) return;
    await dbConnect();

    const amountUsd = Number(params.amountUsd);
    if (!Number.isFinite(amountUsd) || amountUsd <= 0) return;

    const signed = params.isPositive ? amountUsd : -amountUsd;
    const portfolio = await Portfolio.findOne({ userId: params.userId });
    if (portfolio) {
        portfolio.totalValue += signed;
        portfolio.investedCapital += signed;
        portfolio.unrealizedGain = portfolio.totalValue - portfolio.investedCapital;
        portfolio.lastUpdated = new Date();
        await portfolio.save();
    } else {
        await Portfolio.create({
            userId: params.userId,
            totalValue: signed,
            investedCapital: signed,
            unrealizedGain: 0,
            annualizedReturn: 0,
        });
    }

    await Transaction.create({
        userId: params.userId,
        refId: `ADMIN-${crypto.randomUUID()}`,
        date: new Date(),
        type: params.type || "Admin Adjustment",
        asset: params.asset || "Balance Adjustment",
        amount: amountUsd,
        status: "Completed",
        isPositive: params.isPositive,
    });

    revalidatePath("/admin/transactions");
    revalidatePath("/admin/users");
    revalidatePath("/dashboard");
}

export async function adminReverseTransaction(refId: string) {
    if (!(await isAdminFromCookies())) return;
    await dbConnect();

    const txn = await Transaction.findOne({ refId }).lean();
    if (!txn) return;
    if (txn.type !== "Admin Adjustment" && !String(txn.type || "").toLowerCase().includes("admin")) return;

    const signed = txn.isPositive ? -Number(txn.amount) : Number(txn.amount);
    const portfolio = await Portfolio.findOne({ userId: String(txn.userId) });
    if (portfolio) {
        portfolio.totalValue += signed;
        portfolio.investedCapital += signed;
        portfolio.unrealizedGain = portfolio.totalValue - portfolio.investedCapital;
        portfolio.lastUpdated = new Date();
        await portfolio.save();
    }

    await Transaction.create({
        userId: txn.userId,
        refId: `ADMIN-REV-${crypto.randomUUID()}`,
        date: new Date(),
        type: "Admin Reversal",
        asset: `Reversal of ${txn.refId}`,
        amount: Number(txn.amount),
        status: "Completed",
        isPositive: signed > 0,
    });

    revalidatePath("/admin/transactions");
    revalidatePath("/admin/users");
    revalidatePath("/dashboard");
}

