"use client";

import React, { useEffect, useState } from "react";
import { Icons } from "@/components/ui/icons";

type Holding = {
    _id: string;
    name: string;
    assetClass: string;
    allocationPct: number;
    entryValueUsd: number;
    currentValueUsd: number;
    status: string;
    details?: {
        riskProfile?: string;
        lockIn?: string;
        distribution?: string;
        summary?: string;
    };
};

export default function PortfolioPage() {
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const [holdings, setHoldings] = useState<Holding[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const run = async () => {
            try {
                const res = await fetch("/api/dashboard/holdings", { cache: "no-store" });
                if (!res.ok) {
                    const data = await res.json().catch(() => ({}));
                    throw new Error(data.message || "Failed to fetch holdings");
                }
                const data = await res.json();
                setHoldings(Array.isArray(data) ? data : []);
            } catch (err: unknown) {
                setError(err instanceof Error ? err.message : "Failed to fetch holdings");
            } finally {
                setIsLoading(false);
            }
        };
        run();
    }, []);

    const toggleRow = (id: string) => {
        if (expandedId === id) setExpandedId(null);
        else setExpandedId(id);
    };

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
    };

    return (
        <div className="p-6 lg:p-10 max-w-7xl mx-auto space-y-8 animate-fade-in relative min-h-full">
            {/* Header */}
            <div className="flex items-end justify-between border-b border-white/10 pb-6">
                <div>
                    <h1 className="text-3xl font-serif text-white tracking-wide mb-2">Detailed Holdings</h1>
                    <p className="text-neutral-400 text-sm tracking-widest uppercase">Portfolio Breakdown & Analysis</p>
                </div>
                <button className="hidden sm:flex items-center gap-2 border border-white/10 hover:border-qt-gold px-4 py-2 rounded-sm text-xs font-bold uppercase tracking-widest text-qt-gold transition-colors bg-white/5">
                    <Icons.fileText className="w-4 h-4" /> Download PDF
                </button>
            </div>

            {isLoading ? (
                <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
                    <div className="w-10 h-10 border-2 border-qt-gold/20 border-t-qt-gold rounded-full animate-spin"></div>
                    <p className="text-neutral-500 text-xs font-bold uppercase tracking-widest">Retrieving Holdings...</p>
                </div>
            ) : error ? (
                <div className="bg-red-900/10 text-red-400 p-6 rounded-sm border border-red-900/30 text-center">
                    <Icons.info className="w-6 h-6 mx-auto mb-2" />
                    <p className="text-sm font-medium">{error}</p>
                </div>
            ) : holdings.length === 0 ? (
                <div className="bg-white/5 border border-white/10 rounded-lg p-12 text-center text-neutral-400">
                    No holdings available yet.
                </div>
            ) : (
                <div className="w-full overflow-x-auto pb-20">
                    <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-white/10 text-[10px] uppercase tracking-widest text-neutral-500 font-bold bg-qt-dark/50">
                            <th className="p-4 font-semibold w-1/4">Asset Name</th>
                            <th className="p-4 font-semibold">Asset Class</th>
                            <th className="p-4 font-semibold text-right">Allocation</th>
                            <th className="p-4 font-semibold text-right">Entry Value</th>
                            <th className="p-4 font-semibold text-right">Current Value</th>
                            <th className="p-4 font-semibold text-right">Return</th>
                            <th className="p-4 font-semibold text-right">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {holdings.map((asset) => {
                            const id = asset._id;
                            const isExpanded = expandedId === id;
                            const returnPct =
                                asset.entryValueUsd > 0
                                    ? ((asset.currentValueUsd - asset.entryValueUsd) / asset.entryValueUsd) * 100
                                    : 0;
                            return (
                                <React.Fragment key={id}>
                                    <tr
                                        className={`group cursor-pointer transition-colors border-b border-white/5 ${isExpanded ? 'bg-white/5' : 'hover:bg-white-[0.02]'}`}
                                        onClick={() => toggleRow(id)}
                                    >
                                        <td className="p-4 font-serif text-white group-hover:text-qt-gold transition-colors">
                                            <div className="flex items-center gap-3">
                                                <Icons.chevronDown className={`w-4 h-4 text-neutral-600 transition-transform ${isExpanded ? 'rotate-180 text-qt-gold' : ''}`} />
                                                {asset.name}
                                            </div>
                                        </td>
                                        <td className="p-4 text-sm text-neutral-400">{asset.assetClass}</td>
                                        <td className="p-4 text-sm text-white font-mono text-right">{asset.allocationPct.toFixed(1)}%</td>
                                        <td className="p-4 text-sm text-neutral-400 font-mono text-right">{formatCurrency(asset.entryValueUsd)}</td>
                                        <td className="p-4 text-sm text-white font-mono text-right">{formatCurrency(asset.currentValueUsd)}</td>
                                        <td className={`p-4 text-sm font-mono text-right ${returnPct >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                            {returnPct >= 0 ? '+' : ''}{returnPct.toFixed(2)}%
                                        </td>
                                        <td className="p-4 text-[10px] uppercase tracking-widest font-bold text-neutral-500 text-right">
                                            {asset.status}
                                        </td>
                                    </tr>

                                    {/* Expanded Details Row */}
                                    {isExpanded && (
                                        <tr className="bg-qt-dark/50 border-b border-white/5">
                                            <td colSpan={7} className="p-0">
                                                <div className="p-8 grid grid-cols-1 lg:grid-cols-3 gap-8 border-l-2 border-qt-gold ml-4 my-4 animate-fade-in">

                                                    {/* Summary */}
                                                    <div className="lg:col-span-1 space-y-4">
                                                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-qt-gold">Investment Summary</h4>
                                                        <p className="text-sm text-neutral-300 leading-relaxed">
                                                            {asset.details?.summary || "—"}
                                                        </p>
                                                        <button className="text-xs text-white hover:text-qt-gold transition-colors font-bold uppercase tracking-widest flex items-center gap-2 mt-4">
                                                            View Full Prospectus <Icons.chevronDown className="w-3 h-3 -rotate-90" />
                                                        </button>
                                                    </div>

                                                    {/* Metrics */}
                                                    <div className="lg:col-span-2 grid grid-cols-2 md:grid-cols-4 gap-6">
                                                        <div>
                                                            <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 mb-1">Risk Profile</p>
                                                            <p className="text-sm text-white font-medium">{asset.details?.riskProfile || "—"}</p>
                                                        </div>
                                                        <div>
                                                            <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 mb-1">Lock-in Period</p>
                                                            <p className="text-sm text-white font-medium">{asset.details?.lockIn || "—"}</p>
                                                        </div>
                                                        <div>
                                                            <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 mb-1">Distribution</p>
                                                            <p className="text-sm text-white font-medium">{asset.details?.distribution || "—"}</p>
                                                        </div>
                                                        <div>
                                                            <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 mb-1">Performance</p>
                                                            <div className="h-8 w-full mt-2 bg-gradient-to-r from-qt-matte to-white/5 border border-white/10 rounded-sm relative overflow-hidden flex items-end">
                                                                {/* Mock mini sparkline */}
                                                                <svg className="absolute bottom-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 20">
                                                                    <path d="M0,20 L10,15 L20,18 L40,10 L60,12 L80,5 L100,2 L100,20 Z" fill="rgba(198, 167, 94, 0.1)" stroke="#C6A75E" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                                                                </svg>
                                                            </div>
                                                        </div>
                                                    </div>

                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </React.Fragment>
                            );
                        })}
                    </tbody>
                    </table>
                </div>
            )}

            <div className="absolute bottom-0 left-0 right-0 p-6 flex justify-center pointer-events-none">
                <span className="text-[10px] tracking-[0.2em] font-bold text-neutral-600 uppercase">Portfolio Managed by Licensed Investment Professionals</span>
            </div>
        </div>
    );
}
