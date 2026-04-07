"use client";

import { useState } from "react";
import { FormSubmitButton } from "@/components/ui/form-submit-button";
import { createAdminAdjustmentFromForm, setUserPortfolioBalancesFromForm } from "./actions";

type UserPortfolioValues = {
    totalValue: number;
    investedCapital: number;
    unrealizedGain: number;
    annualizedReturn: number;
} | null;

type UserBalanceFormsProps = {
    userId: string;
    portfolio: UserPortfolioValues;
};

function parseNumber(value: string) {
    const n = Number(value);
    return Number.isFinite(n) ? n : 0;
}

function formatNumber(value: number) {
    return Number.isFinite(value) ? String(Number(value.toFixed(2))) : "0";
}

function calculateGrowthPercent(totalValue: number, accountBalance: number, unrealizedGain: number) {
    const portfolioValue = totalValue - accountBalance;
    return portfolioValue > 0 ? (unrealizedGain / portfolioValue) * 100 : 0;
}

export function UserBalanceForms({ userId, portfolio }: UserBalanceFormsProps) {
    const [totalValue, setTotalValue] = useState(String(portfolio?.totalValue ?? 0));
    const [investedCapital, setInvestedCapital] = useState(String(portfolio?.investedCapital ?? 0));
    const [unrealizedGain, setUnrealizedGain] = useState(String(portfolio?.unrealizedGain ?? 0));
    const [annualizedReturn, setAnnualizedReturn] = useState(String(portfolio?.annualizedReturn ?? 0));

    const updateGrowth = (nextTotalValue: string, nextInvestedCapital: string, nextUnrealizedGain: string) => {
        setAnnualizedReturn(
            formatNumber(
                calculateGrowthPercent(
                    parseNumber(nextTotalValue),
                    parseNumber(nextInvestedCapital),
                    parseNumber(nextUnrealizedGain)
                )
            )
        );
    };

    return (
        <>
            <form action={setUserPortfolioBalancesFromForm} className="space-y-3">
                <input type="hidden" name="userId" value={userId} />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label className="block text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">Portfolio Value</label>
                        <input
                            name="totalValue"
                            type="number"
                            step="0.01"
                            value={totalValue}
                            onChange={(event) => {
                                const next = event.target.value;
                                setTotalValue(next);
                                updateGrowth(next, investedCapital, unrealizedGain);
                            }}
                            className="w-full bg-black/30 border border-white/10 rounded px-3 py-2 text-white font-mono text-sm outline-none focus:border-qt-gold"
                        />
                    </div>
                    <div>
                        <label className="block text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">Account Balance</label>
                        <input
                            name="investedCapital"
                            type="number"
                            step="0.01"
                            value={investedCapital}
                            onChange={(event) => {
                                const next = event.target.value;
                                setInvestedCapital(next);
                                updateGrowth(totalValue, next, unrealizedGain);
                            }}
                            className="w-full bg-black/30 border border-white/10 rounded px-3 py-2 text-white font-mono text-sm outline-none focus:border-qt-gold"
                        />
                    </div>
                    <div>
                        <label className="block text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">Unrealized</label>
                        <input
                            name="unrealizedGain"
                            type="number"
                            step="0.01"
                            value={unrealizedGain}
                            onChange={(event) => {
                                const next = event.target.value;
                                setUnrealizedGain(next);
                                updateGrowth(totalValue, investedCapital, next);
                            }}
                            className="w-full bg-black/30 border border-white/10 rounded px-3 py-2 text-white font-mono text-sm outline-none focus:border-qt-gold"
                        />
                    </div>
                    <div>
                        <label className="block text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">Growth %</label>
                        <input
                            name="annualizedReturn"
                            type="number"
                            step="0.01"
                            value={annualizedReturn}
                            onChange={(event) => setAnnualizedReturn(event.target.value)}
                            className="w-full bg-black/30 border border-white/10 rounded px-3 py-2 text-white font-mono text-sm outline-none focus:border-qt-gold"
                        />
                    </div>
                </div>
                <FormSubmitButton
                    label="Save Balances"
                    pendingLabel="Saving..."
                    className="btn-primary w-full"
                />
            </form>

            <div className="h-px bg-white/10 my-4"></div>

            <form action={createAdminAdjustmentFromForm} className="space-y-3">
                <input type="hidden" name="userId" value={userId} />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label className="block text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">Adjustment USD</label>
                        <input
                            name="amountUsd"
                            type="number"
                            step="0.01"
                            placeholder="e.g. 500 or -250"
                            className="w-full bg-black/30 border border-white/10 rounded px-3 py-2 text-white font-mono text-sm outline-none focus:border-qt-gold"
                        />
                    </div>
                    <div>
                        <label className="block text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">Memo</label>
                        <input
                            name="memo"
                            placeholder="Reason"
                            className="w-full bg-black/30 border border-white/10 rounded px-3 py-2 text-white text-sm outline-none focus:border-qt-gold"
                        />
                    </div>
                </div>
                <FormSubmitButton
                    label="Create Adjustment Transaction"
                    pendingLabel="Creating..."
                    className="btn-secondary w-full"
                />
            </form>
        </>
    );
}
