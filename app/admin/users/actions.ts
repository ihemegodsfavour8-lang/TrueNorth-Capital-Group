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

type ActionResult = {
    ok: boolean;
    message: string;
};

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

    const updatedUser = (await User.findByIdAndUpdate(
        params.userId,
        {
            accountGrowth: params.accountGrowth,
            initialCapital: params.initialCapital,
        },
        { new: true }
    ).lean()) as { _id: unknown; initialCapital?: number; accountGrowth?: number } | null;

    const existingPortfolio = (await Portfolio.findOne({ userId: params.userId }).lean()) as
        | { _id: unknown }
        | null;

    if (!existingPortfolio && updatedUser) {
        const config = (await PortfolioConfig.findOne({}).lean()) as {
            globalProfitRate?: number;
        } | null;

        const initialCapital = toFiniteNumber(updatedUser.initialCapital);
        const accountGrowth = toFiniteNumber(updatedUser.accountGrowth);
        const globalProfitRate = toFiniteNumber(
            config?.globalProfitRate,
            DEFAULT_GLOBAL_PROFIT_RATE
        );

        const totalValue = initialCapital * (1 + accountGrowth) * (1 + globalProfitRate);
        const profit = totalValue - initialCapital;

        await Portfolio.create({
            userId: params.userId,
            totalValue,
            investedCapital: 0, // Available Balance starts at 0 in the portfolio record
            unrealizedGain: profit,
            annualizedReturn:
                initialCapital > 0 ? ((totalValue / initialCapital) - 1) * 100 : 0,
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
    if (!(await isAdminFromCookies())) {
        throw new Error("Unauthorized action.");
    }

    await dbConnect();

    const existing = await Portfolio.findOne({ userId: params.userId });

    const oldTotal = Number(existing?.totalValue || 0);
    const oldProfit = Number(existing?.unrealizedGain || 0);
    const oldGrowth = Number(existing?.annualizedReturn || 0);
    const oldAvailable = Number(existing?.investedCapital || 0);

    const submittedTotalValue = toFiniteNumber(params.totalValue);
    const submittedGrowthPercent = toFiniteNumber(params.annualizedReturn);

    let baseCapital = Math.max(0, oldTotal - oldProfit);
    let profit = Math.max(0, oldProfit);
    let available = Math.max(0, oldAvailable);

    const delta = submittedTotalValue - oldTotal;

    if (delta > 0) {
        if (available < delta) {
            throw new Error("Insufficient available balance.");
        }

        available -= delta;
        baseCapital += delta;
    }

    if (delta < 0) {
        let withdraw = Math.abs(delta);

        const profitUsed = Math.min(profit, withdraw);
        profit -= profitUsed;
        withdraw -= profitUsed;

        if (withdraw > 0) {
            if (baseCapital < withdraw) {
                throw new Error("Insufficient portfolio funds.");
            }

            baseCapital -= withdraw;
        }

        available += Math.abs(delta);
    }

    if (baseCapital <= 0) {
        baseCapital = 0;
        profit = 0;
    }

    const newProfit = baseCapital > 0 ? baseCapital * (submittedGrowthPercent / 100) : 0;
    const totalValue = baseCapital + newProfit;

    await Portfolio.findOneAndUpdate(
        { userId: params.userId },
        {
            userId: params.userId,
            totalValue,
            investedCapital: available,
            unrealizedGain: newProfit,
            annualizedReturn: baseCapital > 0 ? submittedGrowthPercent : 0,
            lastUpdated: new Date(),
        },
        { upsert: true, new: true }
    );

    revalidateFinancialPaths();
}

export async function setUserPortfolioBalancesFromForm(
    formData: FormData
): Promise<ActionResult> {
    try {
        const userId = String(formData.get("userId") || "");
        if (!userId) {
            return { ok: false, message: "Missing user ID." };
        }

        const totalValue = toFiniteNumber(formData.get("totalValue"));
        const investedCapital = toFiniteNumber(formData.get("investedCapital"));
        const growthInput = formData.get("annualizedReturn");
        const annualizedReturn = toFiniteNumber(growthInput);

        await setUserPortfolioBalances({
            userId,
            totalValue,
            investedCapital,
            unrealizedGain: 0,
            annualizedReturn,
        });

        return { ok: true, message: "Portfolio balances updated successfully." };
    } catch (error) {
        return {
            ok: false,
            message:
                error instanceof Error
                    ? error.message
                    : "Failed to update portfolio balances.",
        };
    }
}

export async function transferUserPortfolioFunds(params: {
    userId: string;
    direction: "available_to_portfolio" | "portfolio_to_available";
    amount: number;
}): Promise<ActionResult> {
    try {
        if (!(await isAdminFromCookies())) {
            return { ok: false, message: "Unauthorized action." };
        }

        await dbConnect();

        const amount = Number(params.amount);
        if (!Number.isFinite(amount) || amount <= 0) {
            return { ok: false, message: "Enter a valid transfer amount." };
        }

        const portfolio = await Portfolio.findOne({ userId: params.userId });

        const oldTotal = Number(portfolio?.totalValue || 0);
        const oldProfit = Number(portfolio?.unrealizedGain || 0);
        const oldGrowth = Number(portfolio?.annualizedReturn || 0);
        const oldAvailable = Number(portfolio?.investedCapital || 0);

        let baseCapital = Math.max(0, oldTotal - oldProfit);
        let profit = Math.max(0, oldProfit);
        let available = Math.max(0, oldAvailable);

        if (params.direction === "available_to_portfolio") {
            if (available < amount) {
                return { ok: false, message: "Insufficient available balance." };
            }

            available -= amount;
            baseCapital += amount;
        } else {
            const totalPortfolioFunds = baseCapital + profit;

            if (totalPortfolioFunds < amount) {
                return { ok: false, message: "Insufficient portfolio funds." };
            }

            let remaining = amount;

            // 1. consume profit first
            const profitUsed = Math.min(profit, remaining);
            profit -= profitUsed;
            remaining -= profitUsed;

            // 2. then consume principal/base capital
            if (remaining > 0) {
                if (baseCapital < remaining) {
                    return { ok: false, message: "Insufficient portfolio funds." };
                }

                baseCapital -= remaining;
                remaining = 0;
            }

            // 3. full moved amount goes to available
            available += amount;
        }

        // if portfolio is fully emptied, stop profit/growth
        if (baseCapital <= 0) {
            baseCapital = 0;
            profit = 0;
        }

        // preserve the remaining profit after transfer
        const nextProfit = baseCapital > 0 ? profit : 0;
        const totalValue = baseCapital + nextProfit;

        await Portfolio.findOneAndUpdate(
            { userId: params.userId },
            {
                userId: params.userId,
                totalValue,
                investedCapital: available,
                unrealizedGain: nextProfit,
                annualizedReturn: baseCapital > 0 ? oldGrowth : 0,
                lastUpdated: new Date(),
            },
            { upsert: true, new: true }
        );

        revalidateFinancialPaths();

        return {
            ok: true,
            message:
                params.direction === "available_to_portfolio"
                    ? "Funds moved from available balance to portfolio."
                    : "Funds moved from portfolio to available balance.",
        };
    } catch (error) {
        return {
            ok: false,
            message:
                error instanceof Error
                    ? error.message
                    : "Failed to transfer funds.",
        };
    }
}

export async function createAdminAdjustment(params: {
    userId: string;
    amountUsd: number;
    memo: string;
}) {
    if (!(await isAdminFromCookies())) {
        throw new Error("Unauthorized action.");
    }

    await dbConnect();

    const amountUsd = Number(params.amountUsd);
    if (!Number.isFinite(amountUsd) || amountUsd === 0) {
        throw new Error("Enter a valid adjustment amount.");
    }

    const portfolio = await Portfolio.findOne({ userId: params.userId });

    if (portfolio) {
        portfolio.investedCapital = Number(portfolio.investedCapital || 0) + amountUsd;

        if (portfolio.investedCapital < 0) {
            throw new Error("Available balance cannot go below zero.");
        }

        portfolio.lastUpdated = new Date();
        await portfolio.save();
    } else {
        if (amountUsd < 0) {
            throw new Error("Available balance cannot go below zero.");
        }

        await Portfolio.findOneAndUpdate(
            { userId: params.userId },
            {
                $setOnInsert: {
                    userId: params.userId,
                    totalValue: 0,
                    unrealizedGain: 0,
                    annualizedReturn: 0,
                },
                $inc: {
                    investedCapital: amountUsd,
                },
                $set: {
                    lastUpdated: new Date(),
                },
            },
            { upsert: true, new: true }
        );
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

export async function createAdminAdjustmentFromForm(
    formData: FormData
): Promise<ActionResult> {
    try {
        const userId = String(formData.get("userId") || "");
        if (!userId) {
            return { ok: false, message: "Missing user ID." };
        }

        await createAdminAdjustment({
            userId,
            amountUsd: toFiniteNumber(formData.get("amountUsd"), Number.NaN),
            memo: String(formData.get("memo") || ""),
        });

        return { ok: true, message: "Balance adjustment created successfully." };
    } catch (error) {
        return {
            ok: false,
            message:
                error instanceof Error
                    ? error.message
                    : "Failed to create balance adjustment.",
        };
    }
}

export async function setUserSuspended(
    userId: string,
    suspended: boolean,
    reason?: string
) {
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

export async function deleteUserAccount(params: {
    userId: string;
    confirm: string;
}) {
    if (!(await isAdminFromCookies())) return;
    if (params.confirm !== "DELETE") return;

    await dbConnect();

    const user = (await User.findById(params.userId)
        .select("role email name")
        .lean()) as unknown as
        | { role: "user" | "admin"; email?: string; name?: string }
        | null;

    if (!user) return;
    if (user.role === "admin") return;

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