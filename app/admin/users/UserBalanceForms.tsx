"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { FormSubmitButton } from "@/components/ui/form-submit-button";
import {
    createAdminAdjustmentFromForm,
    setUserPortfolioBalancesFromForm,
    transferUserPortfolioFunds,
} from "./actions";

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

export function UserBalanceForms({ userId, portfolio }: UserBalanceFormsProps) {
    const router = useRouter();
    const [, startTransition] = useTransition();

    const [totalValue, setTotalValue] = useState(String(portfolio?.totalValue ?? 0));
    const [investedCapital, setInvestedCapital] = useState(String(portfolio?.investedCapital ?? 0));
    const [unrealizedGain, setUnrealizedGain] = useState(String(portfolio?.unrealizedGain ?? 0));
    const [annualizedReturn, setAnnualizedReturn] = useState(String(portfolio?.annualizedReturn ?? 0));

    const [portfolioMessage, setPortfolioMessage] = useState("");
    const [portfolioError, setPortfolioError] = useState("");

    const [transferAmount, setTransferAmount] = useState("");
    const [transferDirection, setTransferDirection] = useState<
        "available_to_portfolio" | "portfolio_to_available"
    >("available_to_portfolio");
    const [transferMessage, setTransferMessage] = useState("");
    const [transferError, setTransferError] = useState("");

    const [adjustmentMessage, setAdjustmentMessage] = useState("");
    const [adjustmentError, setAdjustmentError] = useState("");

    return (
        <>
            <form
                action={(formData: FormData) => {
                    startTransition(async () => {
                        setPortfolioMessage("");
                        setPortfolioError("");

                        const result = await setUserPortfolioBalancesFromForm(formData);

                        if (result?.ok) {
                            setPortfolioMessage(result.message || "Balances updated successfully.");
                            router.refresh();
                        } else {
                            setPortfolioError(result?.message || "Failed to update balances.");
                        }
                    });
                }}
                className="space-y-3"
            >
                <input type="hidden" name="userId" value={userId} />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label className="block text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">
                            Portfolio Value
                        </label>
                        <input
                            name="totalValue"
                            type="number"
                            step="0.01"
                            value={totalValue}
                            onChange={(event) => setTotalValue(event.target.value)}
                            className="w-full bg-black/30 border border-white/10 rounded px-3 py-2 text-white font-mono text-sm outline-none focus:border-qt-gold"
                        />
                    </div>

                    <div>
                        <label className="block text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">
                            Account Balance
                        </label>
                        <input
                            name="investedCapital"
                            type="number"
                            step="0.01"
                            value={investedCapital}
                            onChange={(event) => setInvestedCapital(event.target.value)}
                            className="w-full bg-black/30 border border-white/10 rounded px-3 py-2 text-white font-mono text-sm outline-none focus:border-qt-gold"
                        />
                    </div>

                    <div>
                        <label className="block text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">
                            PROFITS
                        </label>
                        <input
                            name="unrealizedGain"
                            type="number"
                            step="0.01"
                            value={unrealizedGain}
                            onChange={(event) => setUnrealizedGain(event.target.value)}
                            className="w-full bg-black/30 border border-white/10 rounded px-3 py-2 text-white font-mono text-sm outline-none focus:border-qt-gold"
                            readOnly
                        />
                    </div>

                    <div>
                        <label className="block text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">
                            Growth %
                        </label>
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

                {portfolioError ? (
                    <div className="text-xs text-red-400 border border-red-500/30 bg-red-500/10 rounded px-3 py-2">
                        {portfolioError}
                    </div>
                ) : null}

                {portfolioMessage ? (
                    <div className="text-xs text-green-400 border border-green-500/30 bg-green-500/10 rounded px-3 py-2">
                        {portfolioMessage}
                    </div>
                ) : null}
            </form>

            <div className="h-px bg-white/10 my-4"></div>

            <form
                action={() => {
                    startTransition(async () => {
                        setTransferMessage("");
                        setTransferError("");

                        const result = await transferUserPortfolioFunds({
                            userId,
                            direction: transferDirection,
                            amount: Number(transferAmount),
                        });

                        if (result?.ok) {
                            setTransferMessage(result.message || "Transfer completed successfully.");
                            setTransferAmount("");
                            router.refresh();
                        } else {
                            setTransferError(result?.message || "Failed to transfer funds.");
                        }
                    });
                }}
                className="space-y-3"
            >
                <div className="text-[10px] uppercase tracking-widest font-bold text-qt-gold mb-2">
                    Transfer Funds
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label className="block text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">
                            Direction
                        </label>
                        <select
                            value={transferDirection}
                            onChange={(event) =>
                                setTransferDirection(
                                    event.target.value as "available_to_portfolio" | "portfolio_to_available"
                                )
                            }
                            className="w-full bg-black/30 border border-white/10 rounded px-3 py-2 text-white text-sm outline-none focus:border-qt-gold"
                        >
                            <option value="available_to_portfolio">Available → Portfolio</option>
                            <option value="portfolio_to_available">Portfolio → Available</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">
                            Amount (USD)
                        </label>
                        <input
                            type="number"
                            step="0.01"
                            value={transferAmount}
                            onChange={(event) => setTransferAmount(event.target.value)}
                            placeholder="e.g. 500"
                            className="w-full bg-black/30 border border-white/10 rounded px-3 py-2 text-white font-mono text-sm outline-none focus:border-qt-gold"
                        />
                    </div>
                </div>

                <FormSubmitButton
                    label="Move Funds"
                    pendingLabel="Moving..."
                    className="btn-secondary w-full"
                />

                {transferError ? (
                    <div className="text-xs text-red-400 border border-red-500/30 bg-red-500/10 rounded px-3 py-2">
                        {transferError}
                    </div>
                ) : null}

                {transferMessage ? (
                    <div className="text-xs text-green-400 border border-green-500/30 bg-green-500/10 rounded px-3 py-2">
                        {transferMessage}
                    </div>
                ) : null}
            </form>

            <div className="h-px bg-white/10 my-4"></div>

            <form
                action={(formData: FormData) => {
                    startTransition(async () => {
                        setAdjustmentMessage("");
                        setAdjustmentError("");

                        const result = await createAdminAdjustmentFromForm(formData);

                        if (result?.ok) {
                            setAdjustmentMessage(result.message || "Balance adjustment created successfully.");
                            router.refresh();
                        } else {
                            setAdjustmentError(result?.message || "Failed to create balance adjustment.");
                        }
                    });
                }}
                className="space-y-3"
            >
                <input type="hidden" name="userId" value={userId} />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <label className="block text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">
                            CREDIT/DEBIT Adjustment USD
                        </label>
                        <input
                            name="amountUsd"
                            type="number"
                            step="0.01"
                            placeholder="e.g. 500 or -250"
                            className="w-full bg-black/30 border border-white/10 rounded px-3 py-2 text-white font-mono text-sm outline-none focus:border-qt-gold"
                        />
                    </div>

                    <div>
                        <label className="block text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">
                            Memo
                        </label>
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

                {adjustmentError ? (
                    <div className="text-xs text-red-400 border border-red-500/30 bg-red-500/10 rounded px-3 py-2">
                        {adjustmentError}
                    </div>
                ) : null}

                {adjustmentMessage ? (
                    <div className="text-xs text-green-400 border border-green-500/30 bg-green-500/10 rounded px-3 py-2">
                        {adjustmentMessage}
                    </div>
                ) : null}
            </form>
        </>
    );
}