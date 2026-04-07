export type AssetId = "stocks" | "bonds" | "crypto" | "reits" | "gold";

export interface AssetConfig {
    id: AssetId;
    label: string;
    basePrice: number;
    sigma: number;
    color: string;
}

export const DEFAULT_GLOBAL_PROFIT_RATE = 0;

const ANNUAL_DRIFT = 0.05;
const HISTORICAL_DAYS = 365;

export const ASSET_CONFIGS: AssetConfig[] = [
    { id: "stocks", label: "Stocks", basePrice: 4200, sigma: 0.15, color: "#3b82f6" },
    { id: "bonds", label: "Bonds", basePrice: 98.5, sigma: 0.06, color: "#22c55e" },
    { id: "crypto", label: "Crypto", basePrice: 45000, sigma: 0.45, color: "#f59e0b" },
    { id: "reits", label: "Real Estate", basePrice: 310, sigma: 0.12, color: "#8b5cf6" },
    { id: "gold", label: "Gold", basePrice: 195, sigma: 0.18, color: "#ef4444" },
];

export const DEFAULT_TARGET_ALLOCATION: Record<AssetId, number> = {
    stocks: 0.60,
    bonds: 0.20,
    crypto: 0.10,
    reits: 0.05,
    gold: 0.05,
};

function mulberry32(seed: number) {
    return function () {
        let t = (seed += 0x6d2b79f5);
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function hashString(str: string): number {
    let hash = 2166136261;
    for (let i = 0; i < str.length; i++) {
        hash ^= str.charCodeAt(i);
        hash = (hash * 16777619) >>> 0;
    }
    return hash;
}

function makePrng(userId: string, assetId: string) {
    const seed = hashString(`${userId}${assetId}`);
    return mulberry32(seed);
}

function normalVariate(rand: () => number): number {
    const u1 = Math.max(rand(), 1e-10);
    const u2 = rand();
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

function round(value: number, decimals: number) {
    return Number(value.toFixed(decimals));
}

export interface DailyPrice {
    date: string;
    price: number;
}

export function generatePriceSeries(
    userId: string,
    asset: AssetConfig,
    days = HISTORICAL_DAYS
): DailyPrice[] {
    const rand = makePrng(userId, asset.id);
    const dt = 1 / 365;

    const prices: number[] = [asset.basePrice];
    for (let i = 1; i <= days; i++) {
        const z = normalVariate(rand);
        const drift = (ANNUAL_DRIFT - 0.5 * asset.sigma ** 2) * dt;
        const shock = asset.sigma * Math.sqrt(dt) * z;
        prices.push(prices[i - 1] * Math.exp(drift + shock));
    }

    const today = new Date();
    return prices.map((price, i) => {
        const d = new Date(today);
        d.setDate(d.getDate() - (days - i));
        return {
            date: d.toISOString().slice(0, 10),
            price: round(Math.max(price, 0.01), 6),
        };
    });
}

export interface Holding {
    asset: AssetId;
    quantity: number;
    currentValue: number;
    allocationPercent: number;
    label: string;
    color: string;
    todayPrice: number;
    yesterdayPrice: number;
}

export interface PortfolioSnapshot {
    totalValue: number;
    dailyChange: number;
    holdings: Holding[];
    historicalPrices: Record<AssetId, number[]>;
    adminProfitRate: number;
    userGrowth: number;
    lastUpdated: string;
}

export function computePortfolioSnapshot(params: {
    userId: string;
    initialCapital: number;
    accountGrowth: number;
    globalProfitRate: number;
    targetAllocation: Record<AssetId, number>;
}): PortfolioSnapshot {
    const { userId, initialCapital, accountGrowth, globalProfitRate, targetAllocation } = params;

    const totalValue = initialCapital * (1 + accountGrowth) * (1 + globalProfitRate);
    const historicalPrices = {} as Record<AssetId, number[]>;
    let yesterdayTotalValue = 0;

    const holdings = ASSET_CONFIGS.map((asset) => {
        const series = generatePriceSeries(userId, asset);
        const prices = series.map((entry) => entry.price);
        const todayPrice = series[series.length - 1].price;
        const yesterdayPrice = series[series.length - 2]?.price ?? todayPrice;

        const allocation = totalValue > 0 ? targetAllocation[asset.id] ?? 0 : 0;
        const currentValue = totalValue > 0 ? totalValue * allocation : 0;
        const quantity = todayPrice > 0 ? currentValue / todayPrice : 0;

        historicalPrices[asset.id] = prices;
        yesterdayTotalValue += quantity * yesterdayPrice;

        return {
            asset: asset.id,
            quantity: round(quantity, 8),
            currentValue: round(currentValue, 2),
            allocationPercent: round(allocation * 100, 4),
            label: asset.label,
            color: asset.color,
            todayPrice: round(todayPrice, 6),
            yesterdayPrice: round(yesterdayPrice, 6),
        };
    });

    return {
        totalValue: round(totalValue, 2),
        dailyChange: round(yesterdayTotalValue > 0 ? totalValue / yesterdayTotalValue - 1 : 0, 8),
        holdings,
        historicalPrices,
        adminProfitRate: globalProfitRate,
        userGrowth: accountGrowth,
        lastUpdated: new Date().toISOString(),
    };
}
