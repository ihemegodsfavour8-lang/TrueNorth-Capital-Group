"use client";

import { useEffect, useMemo, useState } from "react";
import { Icons } from "@/components/ui/icons";
import { DASHBOARD_REFRESH_INTERVAL_MS } from "@/lib/refresh";

type AssetId = "stocks" | "bonds" | "crypto" | "reits" | "gold";

type OverviewData = {
    investedCapital: number;
    unrealizedGain: number;
    annualizedReturn: number;
    managerUpdate?: {
        cioName?: string;
        cioTitle?: string;
        month?: string;
        updates?: Array<{ title: string; content: string }>;
    };
};

type PortfolioSnapshot = {
    totalValue: number;
    dailyChange: number;
    holdings: Array<{
        asset: AssetId;
        quantity: number;
        currentValue: number;
        allocationPercent: number;
        label: string;
        color: string;
    }>;
    historicalPrices: Record<AssetId, number[]>;
    adminProfitRate: number;
    userGrowth: number;
    lastUpdated: string;
};

function formatCurrency(value: number) {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
}

function formatPercent(value: number) {
    return `${value >= 0 ? "+" : ""}${(value * 100).toFixed(2)}%`;
}

function buildPortfolioHistory(snapshot: PortfolioSnapshot) {
    if (snapshot.totalValue <= 0) return [];

    const length = Math.max(...Object.values(snapshot.historicalPrices).map((prices) => prices.length), 0);
    return Array.from({ length }, (_, index) =>
        snapshot.holdings.reduce((sum, holding) => {
            const price = snapshot.historicalPrices[holding.asset]?.[index] ?? 0;
            return sum + price * holding.quantity;
        }, 0)
    );
}

function buildPolyline(values: number[], width: number, height: number) {
    if (values.length < 2) return "";
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1;

    return values
        .map((value, index) => {
            const x = (index / (values.length - 1)) * width;
            const y = height - ((value - min) / range) * height;
            return `${x.toFixed(2)},${y.toFixed(2)}`;
        })
        .join(" ");
}

export default function DashboardOverviewPage() {
    const [overview, setOverview] = useState<OverviewData | null>(null);
    const [snapshot, setSnapshot] = useState<PortfolioSnapshot | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;

        const fetchPortfolio = async () => {
            try {
                const [meRes, overviewRes] = await Promise.all([
                    fetch("/api/user/me", { cache: "no-store" }),
                    fetch("/api/dashboard/overview", { cache: "no-store" }),
                ]);

                if (!meRes.ok) {
                    const errData = await meRes.json().catch(() => ({}));
                    throw new Error(errData.message || "Failed to fetch user");
                }

                const user = await meRes.json();
                const userId = String(user?._id || "");
                if (!userId) throw new Error("User not found");

                const portfolioRes = await fetch(`/api/portfolio/${userId}`, { cache: "no-store" });
                if (!portfolioRes.ok) {
                    const errData = await portfolioRes.json().catch(() => ({}));
                    throw new Error(errData.message || "Failed to fetch portfolio data");
                }

                const [overviewData, portfolioData] = await Promise.all([
                    overviewRes.ok ? overviewRes.json() : Promise.resolve(null),
                    portfolioRes.json(),
                ]);

                if (cancelled) return;
                setOverview(overviewData);
                setSnapshot(portfolioData);
                setError("");
            } catch (err) {
                if (!cancelled) {
                    setError(err instanceof Error ? err.message : "An error occurred while fetching dashboard data");
                }
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        };

        fetchPortfolio();
        const timer = window.setInterval(fetchPortfolio, DASHBOARD_REFRESH_INTERVAL_MS);

        return () => {
            cancelled = true;
            window.clearInterval(timer);
        };
    }, []);

    const portfolioHistory = useMemo(() => (snapshot ? buildPortfolioHistory(snapshot) : []), [snapshot]);
    const chartPoints = useMemo(() => buildPolyline(portfolioHistory, 760, 220), [portfolioHistory]);
    const managerUpdate = overview?.managerUpdate;
    const managerUpdates = managerUpdate?.updates ?? [];
    const hasActivePortfolio = Boolean(snapshot && snapshot.totalValue > 0 && snapshot.holdings.some((holding) => holding.currentValue > 0));

    if (isLoading) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
                <div className="w-10 h-10 border-2 border-qt-gold/20 border-t-qt-gold rounded-full animate-spin"></div>
                <p className="text-neutral-500 text-xs font-bold uppercase tracking-widest">Securing Connection...</p>
            </div>
        );
    }

    if (error || !snapshot) {
        return (
            <div className="p-10 text-center">
                <div className="bg-red-900/10 text-red-400 p-6 rounded-sm border border-red-900/30 inline-block">
                    <Icons.info className="w-6 h-6 mx-auto mb-4" />
                    <p className="font-serif text-lg mb-2">Access Error</p>
                    <p className="text-sm opacity-70 mb-6">{error || "Data not found. Please ensure your account is provisioned."}</p>
                    <button
                        onClick={() => window.location.reload()}
                        className="btn-secondary"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    const dailyChangeColor = snapshot.dailyChange >= 0 ? "text-green-500 bg-green-500/10" : "text-red-400 bg-red-500/10";

    return (
        <div className="p-6 lg:p-10 max-w-7xl mx-auto space-y-10 animate-fade-in">
            <div>
                <h1 className="text-3xl font-serif text-white tracking-wide mb-2">Portfolio Overview</h1>
                <p className="text-neutral-400 text-sm tracking-widest uppercase">
                    As of {new Date(snapshot.lastUpdated).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })} • Secured
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-qt-matte border border-qt-gold/20 rounded-sm p-6 shadow-soft flex flex-col justify-between h-32 hover:border-qt-gold/50 transition-colors">
                    <p className="text-xs text-neutral-400 uppercase tracking-widest font-semibold font-sans">Total Portfolio Value</p>
                    <div className="flex items-end justify-between">
                        <h2 className="text-3xl font-serif text-white">{formatCurrency(snapshot.totalValue)}</h2>
                        <span className={`text-xs px-2 py-1 rounded-sm flex items-center gap-1 font-mono ${dailyChangeColor}`}>
                            <Icons.chevronDown className={`w-3 h-3 ${snapshot.dailyChange >= 0 ? "rotate-180" : ""}`} /> {formatPercent(snapshot.dailyChange)}
                        </span>
                    </div>
                </div>

                <div className="bg-qt-matte border border-qt-gold/20 rounded-sm p-6 shadow-soft flex flex-col justify-between h-32 hover:border-qt-gold/50 transition-colors">
                    <p className="text-xs text-neutral-400 uppercase tracking-widest font-semibold font-sans">Available Balance</p>
                    <div className="flex items-end justify-between">
                        <h2 className="text-3xl font-serif text-white">{formatCurrency(overview?.investedCapital ?? 0)}</h2>
                    </div>
                </div>

                <div className="bg-qt-matte border border-qt-gold/20 rounded-sm p-6 shadow-soft flex flex-col justify-between h-32 hover:border-qt-gold/50 transition-colors">
                    <p className="text-xs text-neutral-400 uppercase tracking-widest font-semibold font-sans">Profits</p>
                    <div className="flex items-end justify-between">
                        <h2 className={`text-3xl font-serif ${(overview?.unrealizedGain ?? 0) >= 0 ? "text-green-400" : "text-red-400"}`}>
                            {(overview?.unrealizedGain ?? 0) >= 0 ? "+" : "-"}{formatCurrency(Math.abs(overview?.unrealizedGain ?? 0))}
                        </h2>
                    </div>
                </div>

                <div className="bg-qt-matte border border-qt-gold/20 rounded-sm p-6 shadow-soft flex flex-col justify-between h-32 hover:border-qt-gold/50 transition-colors">
                    <p className="text-xs text-neutral-400 uppercase tracking-widest font-semibold font-sans">Growth</p>
                    <div className="flex items-end justify-between">
                        <h2 className="text-3xl font-serif text-white">{((overview?.annualizedReturn ?? snapshot.userGrowth * 100)).toFixed(2)}%</h2>
                        <span className="text-xs text-neutral-500 uppercase tracking-wide">Inception</span>
                    </div>
                </div>
            </div>

            <div className="bg-qt-dark border border-white/5 rounded-sm p-6 sm:p-8 shadow-soft">
                <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
                    <div>
                        <h3 className="text-xl font-serif text-white">Portfolio History</h3>
                        <p className="text-[10px] uppercase tracking-widest text-neutral-500 mt-1">365-day simulated total value</p>
                    </div>
                    <div className="text-right">
                        <p className="text-[10px] uppercase tracking-widest text-neutral-500">Admin Profit</p>
                        <p className="text-sm font-mono text-qt-gold">{(snapshot.adminProfitRate * 100).toFixed(2)}%</p>
                    </div>
                </div>

                <svg viewBox="0 0 760 220" className="w-full h-64 overflow-visible" role="img" aria-label="Portfolio history chart">
                    <defs>
                        <linearGradient id="portfolioLine" x1="0" x2="1" y1="0" y2="0">
                            <stop offset="0%" stopColor="#C6A75E" stopOpacity="0.45" />
                            <stop offset="100%" stopColor="#F8D36A" stopOpacity="1" />
                        </linearGradient>
                    </defs>
                    {chartPoints ? (
                        <polyline points={chartPoints} fill="none" stroke="url(#portfolioLine)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                    ) : (
                        <text x="380" y="110" textAnchor="middle" fill="#737373" className="text-xs uppercase tracking-widest">
                            Portfolio history appears after capital is allocated.
                        </text>
                    )}
                </svg>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2 space-y-6">
                    <div className="flex items-center justify-between border-b border-white/10 pb-4">
                        <h3 className="text-xl font-serif text-white">Asset Allocation</h3>
                        <span className="text-xs text-qt-gold uppercase tracking-widest">
                            {hasActivePortfolio ? "Live Simulation" : "Pending Allocation"}
                        </span>
                    </div>

                    <div className="bg-qt-dark border border-white/5 rounded-sm p-8 shadow-soft">
                        {hasActivePortfolio ? (
                            <div className="space-y-6">
                                {snapshot.holdings.map((holding) => (
                                    <div key={holding.asset}>
                                        <div className="flex justify-between text-sm mb-2">
                                            <span className="text-neutral-300 font-semibold tracking-wide">{holding.label}</span>
                                            <span className="text-white font-mono">{holding.allocationPercent.toFixed(2)}%</span>
                                        </div>
                                        <div className="w-full bg-black h-2.5 rounded-sm overflow-hidden border border-white/5">
                                            <div className="h-full" style={{ width: `${holding.allocationPercent}%`, backgroundColor: holding.color }}></div>
                                        </div>
                                        <div className="mt-1 flex justify-between text-[10px] text-neutral-500 font-mono tracking-widest">
                                            <span>{holding.quantity.toFixed(6)} units</span>
                                            <span>{formatCurrency(holding.currentValue)}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="rounded-lg border border-white/10 bg-white/[0.03] p-6 text-center">
                                <p className="text-sm font-semibold uppercase tracking-widest text-neutral-300">
                                    No active allocation yet
                                </p>
                                <p className="mt-3 text-sm leading-relaxed text-neutral-500">
                                    Asset weights are applied after capital or admin growth creates a positive portfolio value.
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="flex items-center justify-between border-b border-white/10 pb-4">
                        <h3 className="text-xl font-serif text-white">Manager Update</h3>
                        <span className="text-xs text-neutral-500 uppercase tracking-widest">{managerUpdate?.month || "Current"}</span>
                    </div>

                    <div className="bg-qt-dark border border-white/5 rounded-sm p-6 shadow-soft h-[calc(100%-3.5rem)] relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-qt-gold/5 blur-3xl pointer-events-none rounded-full -translate-y-1/2 translate-x-1/2"></div>

                        <div className="space-y-6 relative z-10 text-sm leading-relaxed">
                            {managerUpdates.length > 0 ? managerUpdates.map((update, index) => (
                                <div key={`${update.title}-${index}`}>
                                    <h4 className="text-qt-gold font-semibold uppercase tracking-widest text-[10px] mb-2 font-sans">{update.title}</h4>
                                    <p className="text-neutral-300">{update.content}</p>
                                </div>
                            )) : (
                                <p className="text-neutral-400">No manager updates available.</p>
                            )}
                        </div>

                        <div className="mt-8 pt-4 border-t border-white/10 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center">
                                    <Icons.user className="w-4 h-4 text-neutral-400" />
                                </div>
                                <div>
                                    <p className="text-xs text-white font-semibold">{managerUpdate?.cioName || "Portfolio Team"}</p>
                                    <p className="text-[10px] text-neutral-500 uppercase tracking-wide">{managerUpdate?.cioTitle || "Investment Office"}</p>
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
