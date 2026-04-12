"use client";

import { useEffect, useState } from "react";
import { Icons } from "@/components/ui/icons";

type FundRequest = {
    _id: string;
    action: "add" | "withdraw" | "reinvest";
    amountUsd: number;
    status: "pending" | "approved" | "rejected" | "completed";
    referenceId: string;
    createdAt?: string;
    timestamp?: string;
};

type PortfolioOverview = {
    totalValue: number;
    investedCapital: number;
};

function formatCurrency(value: number) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
    }).format(value);
}

export default function WithdrawalPage() {
    const [amount, setAmount] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
    const [referenceId, setReferenceId] = useState<string | null>(null);
    const [requests, setRequests] = useState<FundRequest[]>([]);
    const [overview, setOverview] = useState<PortfolioOverview | null>(null);

    const formatTableDate = (value: string | Date | undefined | null) => {
        if (!value) return "—";

        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return "—";

        return date.toLocaleDateString("en-US", {
            month: "short",
            day: "2-digit",
            year: "numeric",
        });
    };

    const formatStatus = (status: string) => {
        return status.replace(/_/g, " ");
    };

    const getStatusClass = (status: string) => {
        if (status === "approved" || status === "completed") {
            return "text-green-400 bg-green-500/10 border-green-500/20";
        }

        if (status === "rejected") {
            return "text-red-400 bg-red-500/10 border-red-500/20";
        }

        return "text-yellow-300 bg-yellow-500/10 border-yellow-500/20";
    };

    const refresh = async () => {
        const [reqRes, overviewRes] = await Promise.all([
            fetch("/api/fund-requests", { cache: "no-store" }),
            fetch("/api/dashboard/overview", { cache: "no-store" }),
        ]);

        if (reqRes.ok) {
            const data = await reqRes.json();
            const withdrawals = Array.isArray(data)
                ? data.filter((request) => request.action === "withdraw")
                : [];

            const sortedWithdrawals = withdrawals.sort((a, b) => {
                const aTime = new Date(a.createdAt || a.timestamp || 0).getTime();
                const bTime = new Date(b.createdAt || b.timestamp || 0).getTime();
                return bTime - aTime;
            });

            setRequests(sortedWithdrawals);
        }

        if (overviewRes.ok) {
            const data = await overviewRes.json();
            if (data && typeof data.totalValue === "number" && typeof data.investedCapital === "number") {
                setOverview({
                    totalValue: data.totalValue,
                    investedCapital: data.investedCapital,
                });
            }
        }
    };

    useEffect(() => {
        refresh();
        // eslint-disable-next-line react-hooks/exhaustive-deps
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
            setMessage({
                type: "error",
                text: "Withdrawal amount exceeds your available account balance.",
            });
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
            if (!res.ok) {
                throw new Error(data.message || "Failed to submit withdrawal request");
            }

            setAmount("");
            setReferenceId(String(data.referenceId || ""));
            setMessage({ type: "success", text: "Withdrawal request submitted for review." });
            await refresh();
        } catch (err) {
            setMessage({
                type: "error",
                text: err instanceof Error ? err.message : "Failed to submit withdrawal request",
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="p-4 sm:p-6 lg:p-10 max-w-7xl mx-auto space-y-8 animate-fade-in relative min-h-full">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 border-b border-white/10 pb-6">
                <div>
                    <h1 className="text-3xl font-serif text-white tracking-wide mb-2">Withdrawal</h1>
                    <p className="text-neutral-400 text-sm tracking-widest uppercase">
                        Request a withdrawal from your available account balance
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-qt-dark border border-white/5 rounded-sm p-8 shadow-soft">
                        <div className="flex items-center gap-3 border-b border-white/10 pb-4 mb-6">
                            <Icons.briefcase className="w-5 h-5 text-qt-gold" />
                            <h2 className="text-sm font-bold uppercase tracking-widest text-white">
                                New Withdrawal Request
                            </h2>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-2">
                                    Amount (USD)
                                </label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white font-serif text-xl">
                                        $
                                    </span>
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

                            <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
                                {isSubmitting ? "Submitting..." : "Submit Withdrawal"}
                            </button>
                        </form>

                        {message ? (
                            <div
                                className={`mt-6 p-4 rounded-sm border text-sm ${
                                    message.type === "success"
                                        ? "bg-green-500/10 border-green-500/30 text-green-400"
                                        : "bg-red-500/10 border-red-500/30 text-red-400"
                                }`}
                            >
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
                        <div className="flex flex-col gap-3 border-b border-white/10 pb-4 mb-6 sm:flex-row sm:items-center sm:justify-between">
                            <h3 className="text-sm font-bold uppercase tracking-widest text-white">
                                Withdrawal History
                            </h3>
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
                                <table className="w-full min-w-[720px] border-separate border-spacing-y-2">
                                    <thead>
                                        <tr className="text-[10px] uppercase tracking-widest text-neutral-500 font-bold">
                                            <th className="text-left px-4 pb-2">Date</th>
                                            <th className="text-right px-4 pb-2">Amount</th>
                                            <th className="text-left px-4 pb-2">Status</th>
                                            <th className="text-right px-4 pb-2">Reference</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {requests.map((request) => (
                                            <tr key={request._id || request.referenceId} className="bg-white/[0.03]">
                                                <td className="px-4 py-4 text-neutral-300 font-mono text-xs rounded-l-md whitespace-nowrap">
                                                    {formatTableDate(request.createdAt || request.timestamp)}
                                                </td>

                                                <td className="px-4 py-4 text-right font-mono text-white whitespace-nowrap">
                                                    {formatCurrency(request.amountUsd)}
                                                </td>

                                                <td className="px-4 py-4 whitespace-nowrap">
                                                    <span
                                                        className={`inline-flex items-center rounded-sm border px-2 py-1 text-[10px] font-bold uppercase tracking-widest ${getStatusClass(
                                                            request.status
                                                        )}`}
                                                    >
                                                        {formatStatus(request.status)}
                                                    </span>
                                                </td>

                                                <td className="px-4 py-4 text-right text-neutral-400 font-mono text-[10px] rounded-r-md break-all max-w-[260px]">
                                                    {request.referenceId || "—"}
                                                </td>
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
                        <h4 className="text-xs font-bold uppercase tracking-widest text-qt-gold mb-4 border-b border-white/10 pb-4">
                            Available Balance
                        </h4>
                        <p className="text-2xl font-serif text-white">
                            {overview ? formatCurrency(overview.investedCapital) : "—"}
                        </p>
                        <p className="text-xs text-neutral-500 mt-2 uppercase tracking-widest">
                         balance available for withdrawal
                        </p>
                    </div>

                    <div className="bg-qt-dark border border-white/5 rounded-sm p-6 shadow-soft">
                        <h4 className="text-xs font-bold uppercase tracking-widest text-qt-gold mb-4 border-b border-white/10 pb-4">
                            Withdrawal Guidelines
                        </h4>
                        <p className="text-xs text-neutral-400 leading-relaxed mb-4">
                            Withdrawal requests are reviewed against current account status and available
                            balance.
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