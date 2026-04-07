import mongoose from "mongoose";
import { DEFAULT_GLOBAL_PROFIT_RATE, DEFAULT_TARGET_ALLOCATION } from "@/lib/portfolio/engine";

const PortfolioConfigSchema = new mongoose.Schema(
    {
        globalProfitRate: {
            type: Number,
            default: DEFAULT_GLOBAL_PROFIT_RATE,
        },
        targetAllocation: {
            stocks: { type: Number, default: DEFAULT_TARGET_ALLOCATION.stocks },
            bonds: { type: Number, default: DEFAULT_TARGET_ALLOCATION.bonds },
            crypto: { type: Number, default: DEFAULT_TARGET_ALLOCATION.crypto },
            reits: { type: Number, default: DEFAULT_TARGET_ALLOCATION.reits },
            gold: { type: Number, default: DEFAULT_TARGET_ALLOCATION.gold },
        },
    },
    { timestamps: true }
);

export default mongoose.models.PortfolioConfig ||
    mongoose.model("PortfolioConfig", PortfolioConfigSchema);
