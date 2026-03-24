"use client";

import { useState, useEffect } from "react";
import { Icons } from "@/components/ui/icons";

interface PortfolioData {
    totalValue: number;
    investedCapital: number;
    unrealizedGain: number;
    annualizedReturn: number;
    managerUpdate: {
        cioName: string;
        cioTitle: string;
        month: string;
        updates: Array<{ title: string; content: string }>;
    };
    allocations: Array<{ category: string; percentage: number; value: number; color: string }>;
}

export default function DashboardOverviewPage() {
    const [data, setData] = useState<PortfolioData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchPortfolio = async () => {
            try {
                const res = await fetch("/api/dashboard/overview");
                if (res.ok) {
                    const portfolioData = await res.json();
                    setData(portfolioData);
                } else {
                    const errData = await res.json();
                    setError(errData.message || "Failed to fetch portfolio data");
                }
            } catch (err) {
                setError("An error occurred while fetching dashboard data");
            } finally {
                setIsLoading(false);
            }
        };

        fetchPortfolio();
    }, []);

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
    };

    if (isLoading) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
                <div className="w-10 h-10 border-2 border-qt-gold/20 border-t-qt-gold rounded-full animate-spin"></div>
                <p className="text-neutral-500 text-xs font-bold uppercase tracking-widest">Securing Connection...</p>
            </div>
        );
    }

    if (error || !data) {
        return (
            <div className="p-10 text-center">
                <div className="bg-red-900/10 text-red-400 p-6 rounded-sm border border-red-900/30 inline-block">
                    <Icons.info className="w-6 h-6 mx-auto mb-4" />
                    <p className="font-serif text-lg mb-2">Access Error</p>
                    <p className="text-sm opacity-70 mb-6">{error || "Data not found. Please ensure your account is provisioned."}</p>
                    <button 
                        onClick={() => window.location.reload()}
                        className="text-xs font-bold uppercase tracking-widest text-qt-gold hover:text-white transition-colors"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 lg:p-10 max-w-7xl mx-auto space-y-10 animate-fade-in">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-serif text-white tracking-wide mb-2">Portfolio Overview</h1>
                <p className="text-neutral-400 text-sm tracking-widest uppercase">As of {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })} • Secured</p>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Card 1 */}
                <div className="bg-qt-matte border border-qt-gold/20 rounded-sm p-6 shadow-soft flex flex-col justify-between h-32 hover:border-qt-gold/50 transition-colors">
                    <p className="text-xs text-neutral-400 uppercase tracking-widest font-semibold font-sans">Total Portfolio Value</p>
                    <div className="flex items-end justify-between">
                        <h2 className="text-3xl font-serif text-white">{formatCurrency(data.totalValue)}</h2>
                        <span className="text-xs text-green-500 bg-green-500/10 px-2 py-1 rounded-sm flex items-center gap-1 font-mono">
                            <Icons.chevronDown className="w-3 h-3 rotate-180" /> 2.4%
                        </span>
                    </div>
                </div>

                {/* Card 2 */}
                <div className="bg-qt-matte border border-qt-gold/20 rounded-sm p-6 shadow-soft flex flex-col justify-between h-32 hover:border-qt-gold/50 transition-colors">
                    <p className="text-xs text-neutral-400 uppercase tracking-widest font-semibold font-sans">Account Balance</p>
                    <div className="flex items-end justify-between">
                        <h2 className="text-3xl font-serif text-white">{formatCurrency(data.investedCapital)}</h2>
                    </div>
                </div>

                {/* Card 3 */}
                <div className="bg-qt-matte border border-qt-gold/20 rounded-sm p-6 shadow-soft flex flex-col justify-between h-32 hover:border-qt-gold/50 transition-colors">
                    <p className="text-xs text-neutral-400 uppercase tracking-widest font-semibold font-sans">Unrealized Gain</p>
                    <div className="flex items-end justify-between">
                        <h2 className={`text-3xl font-serif ${data.unrealizedGain >= 0 ? "text-green-400" : "text-red-400"}`}>
                            {data.unrealizedGain >= 0 ? "+" : "-"}{formatCurrency(Math.abs(data.unrealizedGain))}
                        </h2>
                    </div>
                </div>

                {/* Card 4 */}
                <div className="bg-qt-matte border border-qt-gold/20 rounded-sm p-6 shadow-soft flex flex-col justify-between h-32 hover:border-qt-gold/50 transition-colors">
                    <p className="text-xs text-neutral-400 uppercase tracking-widest font-semibold font-sans">Annualized Return</p>
                    <div className="flex items-end justify-between">
                        <h2 className="text-3xl font-serif text-white">{data.annualizedReturn}%</h2>
                        <span className="text-xs text-neutral-500 uppercase tracking-wide">Inception</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Asset Allocation Breakdown */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="flex items-center justify-between border-b border-white/10 pb-4">
                        <h3 className="text-xl font-serif text-white">Asset Allocation</h3>
                        <button className="text-xs text-qt-gold hover:text-white uppercase tracking-widest transition-colors flex items-center gap-2">
                            Detailed View <Icons.search className="w-3 h-3" />
                        </button>
                    </div>

                    <div className="bg-qt-dark border border-white/5 rounded-sm p-8 shadow-soft">
                        <div className="space-y-6">
                            {data.allocations.map((alloc, idx) => (
                                <div key={idx}>
                                    <div className="flex justify-between text-sm mb-2">
                                        <span className="text-neutral-300 font-semibold tracking-wide">{alloc.category}</span>
                                        <span className="text-white font-mono">{alloc.percentage}%</span>
                                    </div>
                                    <div className="w-full bg-black h-2.5 rounded-sm overflow-hidden border border-white/5">
                                        <div className="h-full" style={{ width: `${alloc.percentage}%`, backgroundColor: alloc.color }}></div>
                                    </div>
                                    <div className="mt-1 text-right text-[10px] text-neutral-500 font-mono tracking-widest">{formatCurrency(alloc.value)}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Manager Commentary */}
                <div className="space-y-6">
                    <div className="flex items-center justify-between border-b border-white/10 pb-4">
                        <h3 className="text-xl font-serif text-white">Manager Update</h3>
                        <span className="text-xs text-neutral-500 uppercase tracking-widest">{data.managerUpdate.month}</span>
                    </div>

                    <div className="bg-qt-dark border border-white/5 rounded-sm p-6 shadow-soft h-[calc(100%-3.5rem)] relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-qt-gold/5 blur-3xl pointer-events-none rounded-full -translate-y-1/2 translate-x-1/2"></div>

                        <div className="space-y-6 relative z-10 text-sm leading-relaxed">
                            {data.managerUpdate.updates.map((update, idx) => (
                                <div key={idx}>
                                    <h4 className="text-qt-gold font-semibold uppercase tracking-widest text-[10px] mb-2 font-sans">{update.title}</h4>
                                    <p className="text-neutral-300">{update.content}</p>
                                </div>
                            ))}
                        </div>

                        <div className="mt-8 pt-4 border-t border-white/10 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center">
                                    <Icons.user className="w-4 h-4 text-neutral-400" />
                                </div>
                                <div>
                                    <p className="text-xs text-white font-semibold">{data.managerUpdate.cioName}</p>
                                    <p className="text-[10px] text-neutral-500 uppercase tracking-wide">{data.managerUpdate.cioTitle}</p>
                                </div>
                            </div>
                            <Icons.fileText className="w-4 h-4 text-qt-gold cursor-pointer hover:text-white transition-colors" />
                        </div>
                    </div>
                </div>
            </div>

            <div className="pt-10 mb-4 text-center">
                <p className="text-[10px] text-neutral-600 uppercase tracking-[0.2em]">Assets Managed Under Discretionary Mandate • Regulated & Compliant</p>
            </div>
        </div>
    );
}
