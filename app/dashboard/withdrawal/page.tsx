"use client";

import { useEffect, useState } from "react";
import { Icons } from "@/components/ui/icons";
import { DASHBOARD_REFRESH_INTERVAL_MS } from "@/lib/refresh";

type FundRequest = {
    _id: string;
    action: "add" | "withdraw" | "reinvest";
    amountUsd: number;
    status: "pending" | "approved" | "rejected" | "completed";
    referenceId: string;
    createdAt: string;
};

type PortfolioOverview = {
    totalValue: number;
    investedCapital: number;
};

function formatCurrency(value: number) {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
}

export default function WithdrawalPage() {
    const [amount, setAmount] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
    const [referenceId, setReferenceId] = useState<string | null>(null);
    const [requests, setRequests] = useState<FundRequest[]>([]);
    const [overview, setOverview] = useState<PortfolioOverview | null>(null);

    const refresh = async () => {
        const [reqRes, overviewRes] = await Promise.all([
            fetch("/api/fund-requests", { cache: "no-store" }),
            fetch("/api/dashboard/overview", { cache: "no-store" }),
        ]);

        if (reqRes.ok) {
            const data = await reqRes.json();
            setRequests(Array.isArray(data) ? data.filter((request) => request.action === "withdraw") : []);
        }

        if (overviewRes.ok) {
            const data = await overviewRes.json();
            if (data && typeof data.totalValue === "number" && typeof data.investedCapital === "number") {
                setOverview({ totalValue: data.totalValue, investedCapital: data.investedCapital });
            }
        }
    };

    useEffect(() => {
        refresh();
        const timer = window.setInterval(refresh, DASHBOARD_REFRESH_INTERVAL_MS);
        return () => window.clearInterval(timer);
    }, []);

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        setMessage(null);
        setReferenceId(null);

        const amountUsd = Number(amount);
        if (!Number.isFinite(amountUsd) || amountUsd <= 0) {
            setMessage({ type: "error", text: "Enter a valid amount" });
            return;
        }

        if (overview && amountUsd > overview.investedCapital) {
            setMessage({ type: "error", text: "Withdrawal amount exceeds your available account balance." });
            return;
        }

        setIsSubmitting(true);
        try {
            const res = await fetch("/api/fund-requests", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "withdraw", amountUsd }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.message || "Failed to submit withdrawal request");

            setAmount("");
            setReferenceId(String(data.referenceId || ""));
            setMessage({ type: "success", text: "Withdrawal request submitted for review." });
            await refresh();
        } catch (err) {
            setMessage({ type: "error", text: err instanceof Error ? err.message : "Failed to submit withdrawal request" });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="p-4 sm:p-6 lg:p-10 max-w-7xl mx-auto space-y-8 animate-fade-in relative min-h-full">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 border-b border-white/10 pb-6">
                <div>
                    <h1 className="text-3xl font-serif text-white tracking-wide mb-2">Withdrawal</h1>
                    <p className="text-neutral-400 text-sm tracking-widest uppercase">Request a withdrawal from your available account balance</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-qt-dark border border-white/5 rounded-sm p-8 shadow-soft">
                        <div className="flex items-center gap-3 border-b border-white/10 pb-4 mb-6">
                            <Icons.briefcase className="w-5 h-5 text-qt-gold" />
                            <h2 className="text-sm font-bold uppercase tracking-widest text-white">New Withdrawal Request</h2>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-2">Amount (USD)</label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white font-serif text-xl">$</span>
                                    <input
                                        type="number"
                                        required
                                        min="0.01"
                                        step="0.01"
                                        className="w-full h-14 pl-10 pr-4 rounded-sm border border-white/10 bg-qt-matte focus:border-qt-gold focus:ring-1 focus:ring-qt-gold outline-none text-white font-mono text-xl transition-colors"
                                        placeholder="Amount"
                                        value={amount}
                                        onChange={(event) => setAmount(event.target.value)}
                                        disabled={isSubmitting}
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="btn-primary w-full"
                            >
                                {isSubmitting ? "Submitting..." : "Submit Withdrawal Request"}
                            </button>
                        </form>

                        {message ? (
                            <div className={`mt-6 p-4 rounded-sm border text-sm ${message.type === "success" ? "bg-green-500/10 border-green-500/30 text-green-400" : "bg-red-500/10 border-red-500/30 text-red-400"}`}>
                                {message.text}
                                {referenceId ? (
                                    <div className="mt-1 text-xs text-neutral-300">
                                        Reference: <span className="font-mono text-qt-gold">{referenceId}</span>
                                    </div>
                                ) : null}
                            </div>
                        ) : null}
                    </div>

                    <div className="bg-qt-dark border border-white/5 rounded-sm p-8 shadow-soft">
                        <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
                            <h3 className="text-sm font-bold uppercase tracking-widest text-white">Withdrawal History</h3>
                            <button
                                onClick={refresh}
                                className="text-xs font-bold uppercase tracking-widest text-neutral-500 hover:text-white transition-colors"
                                type="button"
                            >
                                Refresh
                            </button>
                        </div>

                        {requests.length === 0 ? (
                            <div className="text-neutral-500 text-sm">No withdrawal requests yet.</div>
                        ) : (
                            <div className="w-full overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="border-b border-white/10 text-[10px] uppercase tracking-widest text-neutral-500 font-bold">
                                            <th className="pb-3">Date</th>
                                            <th className="pb-3 text-right">Amount</th>
                                            <th className="pb-3">Status</th>
                                            <th className="pb-3 text-right">Ref</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-sm">
                                        {requests.map((request) => (
                                            <tr key={request.referenceId} className="border-b border-white/5">
                                                <td className="py-3 text-neutral-300 font-mono text-xs">
                                                    {new Date(request.createdAt).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" })}
                                                </td>
                                                <td className="py-3 text-right font-mono text-white">{formatCurrency(request.amountUsd)}</td>
                                                <td className="py-3 text-neutral-400">{request.status}</td>
                                                <td className="py-3 text-right text-neutral-500 font-mono text-[10px]">{request.referenceId}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="bg-qt-dark border border-white/5 rounded-sm p-6 shadow-soft">
                        <h4 className="text-xs font-bold uppercase tracking-widest text-qt-gold mb-4 border-b border-white/10 pb-4">Available Balance</h4>
                        <p className="text-2xl font-serif text-white">{overview ? formatCurrency(overview.investedCapital) : "—"}</p>
                        <p className="text-xs text-neutral-500 mt-2 uppercase tracking-widest">Manual balance available for withdrawal</p>
                    </div>

                    <div className="bg-qt-dark border border-white/5 rounded-sm p-6 shadow-soft">
                        <h4 className="text-xs font-bold uppercase tracking-widest text-qt-gold mb-4 border-b border-white/10 pb-4">Withdrawal Guidelines</h4>
                        <p className="text-xs text-neutral-400 leading-relaxed mb-4">
                            Withdrawal requests are reviewed against current account status and available balance.
                        </p>
                        <p className="text-xs text-neutral-400 leading-relaxed">
                            Requests are reviewed by the admin team before funds are marked as completed.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
