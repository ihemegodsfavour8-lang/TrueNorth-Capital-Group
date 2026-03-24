import mongoose from "mongoose";

const KycDocumentSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true,
    },
    docType: {
        type: String,
        required: true,
        enum: ["frontId", "backId", "selfie", "proofOfAddress"],
        index: true,
    },
    contentType: {
        type: String,
        required: true,
    },
    data: {
        type: Buffer,
        required: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

KycDocumentSchema.index({ userId: 1, docType: 1 }, { unique: true });

export default mongoose.models.KycDocument || mongoose.model("KycDocument", KycDocumentSchema);
