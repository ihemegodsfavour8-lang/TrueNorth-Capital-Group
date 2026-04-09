"use server";

import crypto from "crypto";
import dbConnect from "@/lib/mongodb";
import { isAdminFromCookies } from "@/lib/auth";
import User from "@/models/User";
import Portfolio from "@/models/Portfolio";
import Transaction from "@/models/Transaction";
import Deposit from "@/models/Deposit";
import FundRequest from "@/models/FundRequest";
import Holding from "@/models/Holding";
import KycDocument from "@/models/KycDocument";
import { notifyEvent, maybeNotifyProfitAlert } from "@/lib/notifications/service";
import PortfolioConfig from "@/models/PortfolioConfig";
import { DEFAULT_GLOBAL_PROFIT_RATE } from "@/lib/portfolio/engine";
import { revalidateFinancialPaths } from "@/lib/revalidate-financial-paths";

function toFiniteNumber(value: unknown, fallback = 0) {
    const n = Number(value);
    return Number.isFinite(n) ? n : fallback;
}

function calculateGrowthPercent(totalValue: number, accountBalance: number, unrealizedGain: number) {
    const portfolioValue = totalValue - accountBalance;
    return portfolioValue > 0 ? (unrealizedGain / portfolioValue) * 100 : 0;
}

export async function setGlobalProfitRate(rate: number) {
    if (!(await isAdminFromCookies())) return;
    if (!Number.isFinite(rate)) return;
    await dbConnect();
    await PortfolioConfig.findOneAndUpdate(
        {},
        { $set: { globalProfitRate: rate } },
        { upsert: true }
    );
    revalidateFinancialPaths();
}

export async function setUserGrowth(params: {
    userId: string;
    accountGrowth: number;
    initialCapital: number;
}) {
    if (!(await isAdminFromCookies())) return;
    await dbConnect();
    const updatedUser = await User.findByIdAndUpdate(params.userId, {
        accountGrowth: params.accountGrowth,
        initialCapital: params.initialCapital,
    }, { new: true }).lean() as { _id: unknown; initialCapital?: number; accountGrowth?: number } | null;

    const existingPortfolio = await Portfolio.findOne({ userId: params.userId }).lean() as
        | { _id: unknown }
        | null;

    if (!existingPortfolio && updatedUser) {
        const config = await PortfolioConfig.findOne({}).lean() as { globalProfitRate?: number } | null;
        const initialCapital = toFiniteNumber(updatedUser.initialCapital);
        const accountGrowth = toFiniteNumber(updatedUser.accountGrowth);
        const globalProfitRate = toFiniteNumber(config?.globalProfitRate, DEFAULT_GLOBAL_PROFIT_RATE);
        const totalValue = initialCapital * (1 + accountGrowth) * (1 + globalProfitRate);

        await Portfolio.create({
            userId: params.userId,
            totalValue,
            investedCapital: initialCapital,
            unrealizedGain: totalValue - initialCapital,
            annualizedReturn: initialCapital > 0 ? ((totalValue / initialCapital) - 1) * 100 : 0,
            lastUpdated: new Date(),
        });
    }

    revalidateFinancialPaths();
}

export async function updateUserRole(userId: string, role: "user" | "admin") {
    if (!(await isAdminFromCookies())) return;
    await dbConnect();
    await User.findByIdAndUpdate(userId, { role });
    revalidateFinancialPaths();
}

export async function updateUserOnboardingStatus(
    userId: string,
    onboardingStatus: "pending_kyc" | "under_review" | "approved" | "rejected"
) {
    if (!(await isAdminFromCookies())) return;
    await dbConnect();
    await User.findByIdAndUpdate(userId, { onboardingStatus });
    revalidateFinancialPaths(["/admin/kyc"]);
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

    const totalValue = toFiniteNumber(params.totalValue);
    const investedCapital = toFiniteNumber(params.investedCapital);
    const unrealizedGain = toFiniteNumber(params.unrealizedGain);
    const calculatedGrowth = calculateGrowthPercent(totalValue, investedCapital, unrealizedGain);
    const annualizedReturn = toFiniteNumber(params.annualizedReturn, calculatedGrowth);

    await Portfolio.findOneAndUpdate(
        { userId: params.userId },
        {
            userId: params.userId,
            totalValue,
            investedCapital,
            unrealizedGain,
            annualizedReturn,
            lastUpdated: new Date(),
        },
        { upsert: true }
    );

    // Check profit alert threshold whenever portfolio is updated
    const user = (await User.findById(params.userId).select("email name").lean()) as unknown as
        | { email?: string; name?: string }
        | null;
    if (user?.email) {
        maybeNotifyProfitAlert({
            user: {
                id: params.userId,
                name: String(user.name || ""),
                email: String(user.email),
            },
            currentValue: totalValue,
            investedCapital,
        });
    }

    revalidateFinancialPaths();
}

export async function setUserPortfolioBalancesFromForm(formData: FormData) {
    const userId = String(formData.get("userId") || "");
    if (!userId) return;

    const totalValue = toFiniteNumber(formData.get("totalValue"));
    const investedCapital = toFiniteNumber(formData.get("investedCapital"));
    const unrealizedGain = toFiniteNumber(formData.get("unrealizedGain"));
    const calculatedGrowth = calculateGrowthPercent(totalValue, investedCapital, unrealizedGain);
    const growthInput = formData.get("annualizedReturn");
    const annualizedReturn =
        growthInput === null || String(growthInput).trim() === ""
            ? calculatedGrowth
            : toFiniteNumber(growthInput, calculatedGrowth);

    await setUserPortfolioBalances({
        userId,
        totalValue,
        investedCapital,
        unrealizedGain,
        annualizedReturn,
    });
}

export async function createAdminAdjustment(params: { userId: string; amountUsd: number; memo: string }) {
    if (!(await isAdminFromCookies())) return;
    await dbConnect();

    const amountUsd = Number(params.amountUsd);
    if (!Number.isFinite(amountUsd) || amountUsd === 0) return;

    const portfolio = await Portfolio.findOne({ userId: params.userId });
    if (portfolio) {
        portfolio.investedCapital = Number(portfolio.investedCapital || 0) + amountUsd;
        portfolio.lastUpdated = new Date();
        await portfolio.save();
    } else {
        await Portfolio.create({
            userId: params.userId,
            totalValue: 0,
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

    revalidateFinancialPaths();
}

export async function createAdminAdjustmentFromForm(formData: FormData) {
    const userId = String(formData.get("userId") || "");
    if (!userId) return;

    await createAdminAdjustment({
        userId,
        amountUsd: toFiniteNumber(formData.get("amountUsd"), Number.NaN),
        memo: String(formData.get("memo") || ""),
    });
}

export async function setUserSuspended(userId: string, suspended: boolean, reason?: string) {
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
        if (suspended) {
            notifyEvent({
                type: "user_account_suspended",
                user: {
                    id: userId,
                    name: String(user.name || ""),
                    email: String(user.email),
                },
                reason: reason || undefined,
            });
        } else {
            notifyEvent({
                type: "user_account_restored",
                user: {
                    id: userId,
                    name: String(user.name || ""),
                    email: String(user.email),
                },
            });
        }
    }
    revalidateFinancialPaths();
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

    // Send deletion email before removing the record
    if (user.email) {
        notifyEvent({
            type: "user_account_deleted",
            user: {
                id: params.userId,
                name: String(user.name || ""),
                email: String(user.email),
            },
        });
    }

    await Promise.all([
        Portfolio.deleteOne({ userId: params.userId }),
        Transaction.deleteMany({ userId: params.userId }),
        Deposit.deleteMany({ userId: params.userId }),
        FundRequest.deleteMany({ userId: params.userId }),
        Holding.deleteMany({ userId: params.userId }),
        KycDocument.deleteMany({ userId: params.userId }),
    ]);

    await User.deleteOne({ _id: params.userId });

    revalidateFinancialPaths(["/admin/kyc"]);
}
