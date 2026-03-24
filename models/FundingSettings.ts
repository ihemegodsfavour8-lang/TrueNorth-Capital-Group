import mongoose from "mongoose";

const FundingSettingsSchema = new mongoose.Schema({
    key: { type: String, required: true, unique: true },
    eTransferEmail: { type: String, default: "" },
    eTransferQuestion: { type: String, default: "" },
    eTransferAnswer: { type: String, default: "" },
    updatedAt: { type: Date, default: Date.now },
});

export default mongoose.models.FundingSettings || mongoose.model("FundingSettings", FundingSettingsSchema);

