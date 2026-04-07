"use client";

import { useEffect, useMemo, useState } from "react";

const MARKET_REFRESH_INTERVAL_MS = 60000;

type MarketData = {
    symbol: string;
    name: string;
    currency: string;
    price: number;
    change: number;
    changePercent: number;
    points: number[];
    marketTime: string;
    source: string;
};

function formatCurrency(value: number, currency: string) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency,
        maximumFractionDigits: 2,
    }).format(value);
}

function formatPercent(value: number) {
    return `${value >= 0 ? "+" : ""}${(value * 100).toFixed(2)}%`;
}

function buildChartPoints(values: number[]) {
    if (values.length < 2) return "";

    const width = 100;
    const height = 50;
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

export default function MarketIntelligenceWidget() {
    const [data, setData] = useState<MarketData | null>(null);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;

        const load = async () => {
            try {
                const response = await fetch("/api/market-intelligence", { cache: "no-store" });
                const payload = await response.json().catch(() => ({}));
                if (!response.ok) {
                    throw new Error(payload.message || "Market data unavailable");
                }
                if (!cancelled) {
                    setData(payload);
                    setError("");
                }
            } catch (err) {
                if (!cancelled) {
                    setError(err instanceof Error ? err.message : "Market data unavailable");
                }
            }
        };

        load();
        const timer = window.setInterval(load, MARKET_REFRESH_INTERVAL_MS);

        return () => {
            cancelled = true;
            window.clearInterval(timer);
        };
    }, []);

    const chartPoints = useMemo(() => buildChartPoints(data?.points ?? []), [data?.points]);
    const isPositive = (data?.change ?? 0) >= 0;

    return (
        <div className="hidden lg:block absolute right-[8%] bottom-[10%] z-20 w-[380px] bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-3xl p-7 shadow-glass hover:shadow-glow transition-all duration-500 hover:-translate-y-2 animate-fade-in">
            <div className="flex justify-between items-start mb-6">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center text-xs font-bold text-white shadow-inner border border-white/5">
                            {data?.symbol?.slice(0, 2) || "MI"}
                        </div>
                        <div className="text-gray-300 font-medium">{data?.name || "Loading market data"}</div>
                    </div>
                    <div className="text-white text-4xl font-bold mt-2 tracking-tight">
                        {data ? formatCurrency(data.price, data.currency) : "Loading..."}
                    </div>
                    <div
                        className={`flex items-center gap-1.5 text-sm mt-2 font-medium px-2 py-1 rounded-md w-fit ${
                            isPositive ? "text-qt-goldBright bg-qt-gold/10" : "text-red-300 bg-red-500/10"
                        }`}
                    >
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className={isPositive ? "" : "rotate-180"} xmlns="http://www.w3.org/2000/svg">
                            <path d="M6 10.5V1.5M6 1.5L1.5 6M6 1.5L10.5 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        {data ? `${data.change >= 0 ? "+" : ""}${formatCurrency(data.change, data.currency)} (${formatPercent(data.changePercent)})` : "Fetching quote"}
                    </div>
                </div>
            </div>

            <div className="relative h-40 w-full mb-6 mt-8">
                {chartPoints ? (
                    <svg className="w-full h-full drop-shadow-[0_4px_12px_rgba(212,175,55,0.3)]" viewBox="0 0 100 50" preserveAspectRatio="none">
                        <polyline
                            fill="none"
                            stroke={isPositive ? "#D4AF37" : "#fca5a5"}
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            points={chartPoints}
                        />
                    </svg>
                ) : (
                    <div className="flex h-full items-center justify-center rounded-xl border border-white/10 bg-black/20 text-xs uppercase tracking-widest text-neutral-500">
                        {error || "Loading chart"}
                    </div>
                )}
            </div>

            <div className="flex items-center justify-between border-t border-white/10 pt-4 text-[10px] uppercase tracking-[0.18em] text-gray-400">
                <span>{data?.source || "Market data"}</span>
                <span>{data ? new Date(data.marketTime).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) : "Updating"}</span>
            </div>
        </div>
    );
}
