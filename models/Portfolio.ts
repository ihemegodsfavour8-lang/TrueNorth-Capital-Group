import mongoose from "mongoose";

const PortfolioSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    totalValue: {
        type: Number,
        required: true,
        default: 0,
    },
    investedCapital: {
        type: Number,
        required: true,
        default: 0,
    },
    unrealizedGain: {
        type: Number,
        required: true,
        default: 0,
    },
    annualizedReturn: {
        type: Number,
        required: true,
        default: 0,
    },
    lastUpdated: {
        type: Date,
        default: Date.now,
    },
    managerUpdate: {
        cioName: String,
        cioTitle: String,
        month: String,
        updates: [
            {
                title: String,
                content: String,
            },
        ],
    },
    allocations: [
        {
            category: String,
            percentage: Number,
            value: Number,
            color: String,
        },
    ],
});

export default mongoose.models.Portfolio || mongoose.model("Portfolio", PortfolioSchema);
