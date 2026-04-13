import { NextResponse } from "next/server";

const MARKET_SYMBOL = "SPY";
const MARKET_SOURCE_URL = `https://query1.finance.yahoo.com/v8/finance/chart/${MARKET_SYMBOL}?range=1d&interval=5m`;

type YahooChartResponse = {
    chart?: {
        result?: Array<{
            meta?: {
                symbol?: string;
                longName?: string;
                shortName?: string;
                regularMarketPrice?: number;
                previousClose?: number;
                chartPreviousClose?: number;
                currency?: string;
                regularMarketTime?: number;
            };
            timestamp?: number[];
            indicators?: {
                quote?: Array<{
                    close?: Array<number | null>;
                }>;
            };
        }>;
        error?: unknown;
    };
};

function toNumber(value: unknown) {
    const numberValue = Number(value);
    return Number.isFinite(numberValue) ? numberValue : null;
}

export async function GET() {
    try {
        const response = await fetch(MARKET_SOURCE_URL, {
            cache: "no-store",
            headers: {
                Accept: "application/json",
                "User-Agent": "Mozilla/5.0",
            },
        });

        if (!response.ok) {
            return NextResponse.json({ message: "Market data unavailable" }, { status: 502 });
        }

        const data = await response.json() as YahooChartResponse;
        const result = data.chart?.result?.[0];
        const meta = result?.meta;
        const closes = result?.indicators?.quote?.[0]?.close ?? [];
        const points = closes
            .map(toNumber)
            .filter((value): value is number => value !== null && value > 0);

        const price = toNumber(meta?.regularMarketPrice) ?? points.at(-1);
        const previousClose = toNumber(meta?.previousClose) ?? toNumber(meta?.chartPreviousClose) ?? points[0];

        if (!price || !previousClose) {
            return NextResponse.json({ message: "Market data incomplete" }, { status: 502 });
        }

        const change = price - previousClose;
        const changePercent = previousClose > 0 ? change / previousClose : 0;
        const marketTime = meta?.regularMarketTime ? new Date(meta.regularMarketTime * 1000).toISOString() : new Date().toISOString();

        return NextResponse.json({
            symbol: meta?.symbol || MARKET_SYMBOL,
            name: meta?.longName || meta?.shortName || "SPDR S&P 500 ETF Trust",
            currency: meta?.currency || "USD",
            price,
            change,
            changePercent,
            points,
            marketTime,
            source: "Live Market Feed",
        });
    } catch {
        return NextResponse.json({ message: "Market data unavailable" }, { status: 502 });
    }
}
