import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import Portfolio from "@/models/Portfolio";
import PortfolioConfig from "@/models/PortfolioConfig";
import {
    computePortfolioSnapshot,
    DEFAULT_GLOBAL_PROFIT_RATE,
    DEFAULT_TARGET_ALLOCATION,
    type AssetId,
} from "@/lib/portfolio/engine";

type PortfolioUser = {
    _id: unknown;
    name?: string;
    email?: string;
    initialCapital?: number;
    accountGrowth?: number;
    onboardingStatus?: string;
};

function getRandomAutoGrowthDelta() {
    const r = Math.random();

    let magnitude;
    if (r < 0.5) {
        magnitude = 0.03 + Math.random() * 0.12;
    } else if (r < 0.8) {
        magnitude = 0.15 + Math.random() * 0.25;
    } else if (r < 0.95) {
        magnitude = 0.4 + Math.random() * 0.35;
    } else {
        magnitude = 1.0 + Math.random() * 5.0;
    }

    const sign = Math.random() >= 0.4 ? 1 : -1;
    return sign * magnitude;
}

function getRandomIntervalMs() {
    return 20000 + Math.floor(Math.random() * 100000);
}

function getAssetDetails(assetId: AssetId) {
    switch (assetId) {
        case "stocks":
            return {
                riskProfile: "Moderate",
                lockIn: "12 months",
                distribution: "Quarterly",
                summary:
                    "Equity-based exposure designed to capture long-term capital appreciation across diversified stock positions.",
            };
        case "bonds":
            return {
                riskProfile: "Low",
                lockIn: "6 months",
                distribution: "Monthly",
                summary:
                    "Fixed-income allocation focused on stability, income generation, and lower portfolio volatility.",
            };
        case "crypto":
            return {
                riskProfile: "High",
                lockIn: "Flexible",
                distribution: "Variable",
                summary:
                    "Digital asset exposure with higher upside potential and increased volatility for growth-focused allocation.",
            };
        case "reits":
            return {
                riskProfile: "Moderate",
                lockIn: "12 months",
                distribution: "Quarterly",
                summary:
                    "Real estate allocation providing property-market exposure and structured income potential.",
            };
        case "gold":
            return {
                riskProfile: "Low to Moderate",
                lockIn: "Flexible",
                distribution: "Non-yielding",
                summary:
                    "Defensive precious metals exposure used for stability, inflation protection, and diversification.",
            };
    }
}

function mapAssetClass(assetId: AssetId) {
    switch (assetId) {
        case "stocks":
            return "Equities";
        case "bonds":
            return "Fixed Income";
        case "crypto":
            return "Digital Assets";
        case "reits":
            return "Real Estate";
        case "gold":
            return "Commodities";
    }
}

export async function buildPortfolioSnapshot(userId: string) {
    await dbConnect();

    const user = (await User.findById(userId)
        .select("name email initialCapital accountGrowth onboardingStatus")
        .lean()) as PortfolioUser | null;

    if (!user) {
        throw new Error("User not found");
    }

    const config = (await PortfolioConfig.findOne({}).lean()) as {
        globalProfitRate?: number;
        targetAllocation?: Partial<Record<AssetId, number>>;
    } | null;

    const globalProfitRate = config?.globalProfitRate ?? DEFAULT_GLOBAL_PROFIT_RATE;

    const targetAllocation: Record<AssetId, number> = {
        stocks: config?.targetAllocation?.stocks ?? DEFAULT_TARGET_ALLOCATION.stocks,
        bonds: config?.targetAllocation?.bonds ?? DEFAULT_TARGET_ALLOCATION.bonds,
        crypto: config?.targetAllocation?.crypto ?? DEFAULT_TARGET_ALLOCATION.crypto,
        reits: config?.targetAllocation?.reits ?? DEFAULT_TARGET_ALLOCATION.reits,
        gold: config?.targetAllocation?.gold ?? DEFAULT_TARGET_ALLOCATION.gold,
    };

    let savedPortfolio = await Portfolio.findOne({ userId }).sort({ lastUpdated: -1, _id: -1 });

    if (savedPortfolio) {
        const now = Date.now();
        const lastAutoGrowthAt = savedPortfolio.lastAutoGrowthAt
            ? new Date(savedPortfolio.lastAutoGrowthAt).getTime()
            : 0;

        const shouldApplyAutoGrowth =
            Number(savedPortfolio.totalValue || 0) > 0 &&
            (!lastAutoGrowthAt || now - lastAutoGrowthAt >= getRandomIntervalMs());

        if (shouldApplyAutoGrowth) {
            const autoDeltaPercent = getRandomAutoGrowthDelta();

            const currentGrowth = Number(savedPortfolio.annualizedReturn || 0);
            const nextGrowth = currentGrowth + autoDeltaPercent;

            const currentPortfolioTotal = Number(savedPortfolio.totalValue || 0);
            const currentProfit = Number(savedPortfolio.unrealizedGain || 0);

            const basePortfolioValue = currentPortfolioTotal - currentProfit;
            const nextProfit = basePortfolioValue * (nextGrowth / 100);
            const nextTotalValue = basePortfolioValue + nextProfit;

            savedPortfolio.annualizedReturn = nextGrowth;
            savedPortfolio.unrealizedGain = nextProfit;
            savedPortfolio.totalValue = nextTotalValue;
            savedPortfolio.lastAutoGrowthAt = new Date();
            savedPortfolio.lastUpdated = new Date();

            await savedPortfolio.save();

            savedPortfolio = await Portfolio.findOne({ userId }).sort({ lastUpdated: -1, _id: -1 });
        }
    }

    const snapshot = savedPortfolio
        ? computePortfolioSnapshot({
              userId,
              initialCapital: Number(savedPortfolio.totalValue || 0),
              accountGrowth: 0,
              globalProfitRate: 0,
              targetAllocation,
              simulationSignal: Number(savedPortfolio.annualizedReturn || 0) / 100,
          })
        : computePortfolioSnapshot({
              userId,
              initialCapital: Number(user.initialCapital || 0),
              accountGrowth: Number(user.accountGrowth || 0),
              globalProfitRate,
              targetAllocation,
          });

    if (savedPortfolio) {
        snapshot.totalValue = Number(savedPortfolio.totalValue || 0);
        snapshot.adminProfitRate = globalProfitRate;
        snapshot.userGrowth = Number(savedPortfolio.annualizedReturn || 0) / 100;
        snapshot.lastUpdated = savedPortfolio.lastUpdated
            ? new Date(savedPortfolio.lastUpdated).toISOString()
            : new Date().toISOString();
    }

    const annualizedReturnPct = savedPortfolio
        ? Number(savedPortfolio.annualizedReturn || 0)
        : Number(user.accountGrowth || 0) * 100;

    const holdings = snapshot.holdings.map((asset, index) => {
        const entryValueUsd =
            annualizedReturnPct !== -100
                ? asset.currentValue / (1 + annualizedReturnPct / 100)
                : asset.currentValue;

        return {
            _id: `${userId}-${asset.asset}-${index}`,
            name: asset.label,
            assetClass: mapAssetClass(asset.asset),
            allocationPct: Number(asset.allocationPercent.toFixed(1)),
            entryValueUsd: Number(entryValueUsd.toFixed(2)),
            currentValueUsd: Number(asset.currentValue.toFixed(2)),
            status: "active",
            details: getAssetDetails(asset.asset),
        };
    });

    return {
        user,
        snapshot,
        holdings,
        savedPortfolio,
    };
}