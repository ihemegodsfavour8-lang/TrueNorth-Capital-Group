import mongoose from "mongoose";

const DepositSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        paymentMethod: {
            type: String,
            required: true,
            enum: ["crypto", "etransfer"],
            default: "crypto",
        },
        asset: {
            type: String,
            required: true,
            enum: ["USDT", "BTC", "ETH", "USD"],
        },
        network: {
            type: String,
            required: true,
        },
        amount: {
            type: Number,
            required: true,
            min: 0,
        },
        amountAsset: {
            type: Number,
        },
        assetPriceUsd: {
            type: Number,
        },
        confirmations: {
            type: Number,
        },
        txHash: {
            type: String,
            unique: true,
            sparse: true,
        },
        referenceId: {
            type: String,
        },
        note: {
            type: String,
        },
        status: {
            type: String,
            required: true,
            enum: ["pending", "pending_admin", "approved", "verified", "failed", "rejected"],
            default: "pending",
        },
        verifiedAt: {
            type: Date,
        },
    },
    {
        timestamps: true,
    }
);

export default mongoose.models.Deposit || mongoose.model("Deposit", DepositSchema);