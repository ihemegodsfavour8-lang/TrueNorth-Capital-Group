import mongoose from "mongoose";

const CompanyWalletSchema = new mongoose.Schema({
    asset: {
        type: String,
        required: true,
        enum: ["USDT", "BTC", "ETH"], // Expandable
    },
    network: {
        type: String,
        required: true,
    },
    address: {
        type: String,
        required: true,
    },
    isActive: {
        type: Boolean,
        default: true,
    },
    qrCodeUrl: {
        type: String,
    }
});

export default mongoose.models.CompanyWallet || mongoose.model("CompanyWallet", CompanyWalletSchema);
