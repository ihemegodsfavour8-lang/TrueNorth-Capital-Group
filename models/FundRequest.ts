import mongoose from "mongoose";

const FundRequestSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    action: {
        type: String,
        required: true,
        enum: ["add", "withdraw", "reinvest"],
    },
    amountUsd: {
        type: Number,
        required: true,
        min: 0,
    },
    status: {
        type: String,
        required: true,
        enum: ["pending", "approved", "rejected", "completed"],
        default: "pending",
    },
    referenceId: {
        type: String,
        required: true,
        unique: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

export default mongoose.models.FundRequest || mongoose.model("FundRequest", FundRequestSchema);

