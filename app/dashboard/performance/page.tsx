"use client";

import { useEffect, useState } from "react";
import { Icons } from "@/components/ui/icons";

type PerformanceData = {
    totalValue: number;
    investedCapital: number;
    unrealizedGain: number;
    annualizedReturn: number;
    returnSinceInceptionPct: number;
};

export default function PerformancePage() {
    const [data, setData] = useState<PerformanceData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const run = async () => {
            try {
                const res = await fetch("/api/dashboard/performance", { cache: "no-store" });
                if (!res.ok) {
                    const d = await res.json().catch(() => ({}));
                    throw new Error(d.message || "Failed to fetch performance");
                }
                const d = (await res.json()) as PerformanceData;
                setData(d);
            } catch (err: unknown) {
                setError(err instanceof Error ? err.message : "Failed to fetch performance");
            } finally {
                setIsLoading(false);
            }
        };
        run();
    }, []);

    const formatCurrency = (val: number) =>
        new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(val);

    return (
        <div className="p-6 lg:p-10 max-w-7xl mx-auto space-y-10 animate-fade-in relative min-h-full">
            <div className="flex items-end justify-between border-b border-white/10 pb-6">
                <div>
                    <h1 className="text-3xl font-serif text-white tracking-wide mb-2">
                        Performance Analytics
                    </h1>
                </div>
            </div>

            {isLoading ? (
                <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
                    <div className="w-10 h-10 border-2 border-qt-gold/20 border-t-qt-gold rounded-full animate-spin"></div>
                    <p className="text-neutral-500 text-xs font-bold uppercase tracking-widest">
                        Retrieving Metrics...
                    </p>
                </div>
            ) : error || !data ? (
                <div className="bg-red-900/10 text-red-400 p-6 rounded-sm border border-red-900/30 text-center">
                    <Icons.info className="w-6 h-6 mx-auto mb-2" />
                    <p className="text-sm font-medium">{error || "No data available"}</p>
                </div>
            ) : (
                (() => {
                    const investedCapital = data.totalValue - data.unrealizedGain;

                    return (
                        <>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="bg-qt-matte border border-white/5 rounded-sm p-6 shadow-soft flex flex-col justify-between">
                                    <p className="text-[10px] text-neutral-400 uppercase tracking-widest font-bold">
                                        Portfolio Value
                                    </p>
                                    <h2 className="text-3xl font-serif text-white mt-4">
                                        {formatCurrency(data.totalValue)}
                                    </h2>
                                </div>

                                <div className="bg-qt-matte border border-white/5 rounded-sm p-6 shadow-soft flex flex-col justify-between">
                                    <p className="text-[10px] text-neutral-400 uppercase tracking-widest font-bold">
                                        Invested Capital
                                    </p>
                                    <h2 className="text-3xl font-serif text-neutral-300 mt-4">
                                        {formatCurrency(investedCapital)}
                                    </h2>
                                </div>
                            </div>

                            <div className="bg-qt-dark border border-white/5 rounded-sm p-8 shadow-soft">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-sm font-bold uppercase tracking-widest text-white">
                                        Summary
                                    </h3>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="bg-qt-matte border border-white/5 rounded-sm p-6">
                                        <p className="text-[10px] text-neutral-500 uppercase tracking-widest font-bold mb-2">
                                            Net Profit
                                        </p>
                                        <p
                                            className={`text-xl font-mono ${
                                                data.unrealizedGain >= 0
                                                    ? "text-green-400"
                                                    : "text-red-400"
                                            }`}
                                        >
                                            {formatCurrency(data.unrealizedGain)}
                                        </p>
                                    </div>

                                    <div className="bg-qt-matte border border-white/5 rounded-sm p-6">
                                        <p className="text-[10px] text-neutral-500 uppercase tracking-widest font-bold mb-2">
                                            Growth Rate
                                        </p>
                                        <p
                                            className={`text-xl font-mono ${
                                                data.returnSinceInceptionPct >= 0
                                                    ? "text-green-400"
                                                    : "text-red-400"
                                            }`}
                                        >
                                            {data.returnSinceInceptionPct >= 0 ? "+" : ""}
                                            {data.returnSinceInceptionPct.toFixed(2)}%
                                        </p>
                                    </div>

                                    <div className="bg-qt-matte border border-white/5 rounded-sm p-6">
                                        <p className="text-[10px] text-neutral-500 uppercase tracking-widest font-bold mb-4">
                                            Performance Summary
                                        </p>

                                        <div className="space-y-3">
                                            <div className="flex items-center justify-between border-b border-white/5 pb-2">
                                                <span className="text-xs text-neutral-500 uppercase tracking-widest">
                                                    Status
                                                </span>
                                                <span
                                                    className={`text-xs font-bold uppercase tracking-widest ${
                                                        data.returnSinceInceptionPct >= 0
                                                            ? "text-green-400"
                                                            : "text-red-400"
                                                    }`}
                                                >
                                                    {data.returnSinceInceptionPct >= 0
                                                        ? "Positive"
                                                        : "Negative"}
                                                </span>
                                            </div>

                                            <div className="flex items-center justify-between border-b border-white/5 pb-2">
                                                <span className="text-xs text-neutral-500 uppercase tracking-widest">
                                                    Portfolio Value
                                                </span>
                                                <span className="text-sm font-mono text-white">
                                                    {formatCurrency(data.totalValue)}
                                                </span>
                                            </div>

                                            <div className="flex items-center justify-between border-b border-white/5 pb-2">
                                                <span className="text-xs text-neutral-500 uppercase tracking-widest">
                                                    Invested Capital
                                                </span>
                                                <span className="text-sm font-mono text-white">
                                                    {formatCurrency(investedCapital)}
                                                </span>
                                            </div>

                                            <div className="flex items-center justify-between">
                                                <span className="text-xs text-neutral-500 uppercase tracking-widest">
                                                    Net Profit
                                                </span>
                                                <span
                                                    className={`text-sm font-mono font-bold ${
                                                        data.unrealizedGain >= 0
                                                            ? "text-green-400"
                                                            : "text-red-400"
                                                    }`}
                                                >
                                                    {formatCurrency(data.unrealizedGain)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </>
                    );
                })()
            )}
        </div>
    );
}