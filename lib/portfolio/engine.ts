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
    stocks: 0.20,
    bonds: 0.20,
    crypto: 0.20,
    reits: 0.20,
    gold: 0.20,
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
        hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
}

function makePrng(userId: string, assetId: string) {
    const seed = hashString(`${userId}:${assetId}`);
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

function clamp(value: number, min: number, max: number) {
    return Math.min(Math.max(value, min), max);
}

function normalizeAllocation(weights: Record<AssetId, number>): Record<AssetId, number> {
    const total = Object.values(weights).reduce((sum, value) => sum + Math.max(value, 0), 0) || 1;

    return {
        stocks: Math.max(weights.stocks, 0) / total,
        bonds: Math.max(weights.bonds, 0) / total,
        crypto: Math.max(weights.crypto, 0) / total,
        reits: Math.max(weights.reits, 0) / total,
        gold: Math.max(weights.gold, 0) / total,
    };
}

function getDynamicSimulationBucket(userId: string) {
    const now = Date.now();

    // 8s to 37s random interval, deterministic per current minute/user
    const minuteSeed = hashString(`${userId}:minute:${Math.floor(now / 60000)}`);
    const minuteRand = mulberry32(minuteSeed);
    const intervalMs = 8000 + Math.floor(minuteRand() * 29000);

    return Math.floor(now / intervalMs);
}

function deriveDynamicAllocation(
    userId: string,
    baseAllocation: Record<AssetId, number>,
    growthSignal: number
): Record<AssetId, number> {
    const bucket = getDynamicSimulationBucket(userId);
    const rand = mulberry32(hashString(`${userId}:allocation:${bucket}`));

    const assets: AssetId[] = ["stocks", "bonds", "crypto", "reits", "gold"];

    const shuffled = [...assets].sort(() => rand() - 0.5);
    const leader = shuffled[0];
    const runnerUp = shuffled[1];
    const middle = shuffled[2];
    const laggard = shuffled[3];
    const weakest = shuffled[4];

    const growthTilt = clamp(growthSignal, -2, 2);

    const weights: Record<AssetId, number> = {
        stocks: baseAllocation.stocks + (rand() - 0.5) * 0.24,
        bonds: baseAllocation.bonds + (rand() - 0.5) * 0.24,
        crypto: baseAllocation.crypto + (rand() - 0.5) * 0.24,
        reits: baseAllocation.reits + (rand() - 0.5) * 0.24,
        gold: baseAllocation.gold + (rand() - 0.5) * 0.24,
    };

    // Strong random leadership rotation
    weights[leader] += 0.22;
    weights[runnerUp] += 0.10;
    weights[middle] += 0.02;
    weights[laggard] -= 0.08;
    weights[weakest] -= 0.14;

    // Growth influence, but spread wider so stocks don't always dominate
    if (growthTilt > 0) {
        weights.crypto += growthTilt * 0.06;
        weights.reits += growthTilt * 0.04;
        weights.stocks += growthTilt * 0.02;
        weights.bonds -= growthTilt * 0.04;
        weights.gold -= growthTilt * 0.03;
    } else {
        const defensiveTilt = Math.abs(growthTilt);
        weights.bonds += defensiveTilt * 0.05;
        weights.gold += defensiveTilt * 0.05;
        weights.reits += defensiveTilt * 0.015;
        weights.stocks -= defensiveTilt * 0.035;
        weights.crypto -= defensiveTilt * 0.055;
    }

    const bounded: Record<AssetId, number> = {
        stocks: clamp(weights.stocks, 0.04, 0.42),
        bonds: clamp(weights.bonds, 0.04, 0.42),
        crypto: clamp(weights.crypto, 0.04, 0.42),
        reits: clamp(weights.reits, 0.04, 0.42),
        gold: clamp(weights.gold, 0.04, 0.42),
    };

    return normalizeAllocation(bounded);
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
    simulationSignal?: number;
}): PortfolioSnapshot {
    const {
    userId,
    initialCapital,
    accountGrowth,
    globalProfitRate,
    targetAllocation,
    simulationSignal,
} = params;

    const totalValue = initialCapital * (1 + accountGrowth) * (1 + globalProfitRate);
    const historicalPrices = {} as Record<AssetId, number[]>;
    let yesterdayTotalValue = 0;

    const dynamicAllocation = deriveDynamicAllocation(
    userId,
    targetAllocation,
    simulationSignal ?? (accountGrowth + globalProfitRate)
);

    const holdings = ASSET_CONFIGS.map((asset, index) => {
    const series = generatePriceSeries(userId, asset);
    const prices = series.map((entry) => entry.price);
    const todayPrice = series[series.length - 1].price;
    const yesterdayPrice = series[series.length - 2]?.price ?? todayPrice;

    const allocation = totalValue > 0 ? dynamicAllocation[asset.id] ?? 0 : 0;

    let currentValue = totalValue > 0 ? totalValue * allocation : 0;

    // Force the final holding to absorb rounding difference
    if (index === ASSET_CONFIGS.length - 1) {
        const priorValue = ASSET_CONFIGS.slice(0, index).reduce((sum, prevAsset) => {
            const prevAllocation = totalValue > 0 ? dynamicAllocation[prevAsset.id] ?? 0 : 0;
            return sum + round(totalValue * prevAllocation, 2);
        }, 0);
        currentValue = Math.max(0, round(totalValue - priorValue, 2));
    } else {
        currentValue = round(currentValue, 2);
    }

    const quantity = todayPrice > 0 ? currentValue / todayPrice : 0;

    historicalPrices[asset.id] = prices;
    yesterdayTotalValue += quantity * yesterdayPrice;

    return {
        asset: asset.id,
        quantity: round(quantity, 8),
        currentValue,
        allocationPercent: round(totalValue > 0 ? (currentValue / totalValue) * 100 : 0, 4),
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