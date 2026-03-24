import mongoose from "mongoose";

const HoldingSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    name: {
        type: String,
        required: true,
    },
    assetClass: {
        type: String,
        required: true,
    },
    allocationPct: {
        type: Number,
        required: true,
        min: 0,
    },
    entryValueUsd: {
        type: Number,
        required: true,
        min: 0,
    },
    currentValueUsd: {
        type: Number,
        required: true,
        min: 0,
    },
    status: {
        type: String,
        required: true,
    },
    details: {
        riskProfile: String,
        lockIn: String,
        distribution: String,
        summary: String,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

export default mongoose.models.Holding || mongoose.model("Holding", HoldingSchema);

