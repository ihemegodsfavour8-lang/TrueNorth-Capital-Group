import mongoose from "mongoose";
import { APPROVED_COUNTRIES } from "@/lib/countries";

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Please provide a name"],
        maxlength: [60, "Name cannot be more than 60 characters"],
    },
    email: {
        type: String,
        required: [true, "Please provide an email"],
        unique: true,
        match: [
            /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
            "Please fill a valid email address",
        ],
    },
    phone: {
        type: String,
    },
    countryOfResidence: {
        type: String,
        enum: {
            values: APPROVED_COUNTRIES,
            message: "Please select a valid country of residence",
        },
        trim: true,
    },
    password: {
        type: String,
        required: [true, "Please provide a password"],
        minlength: [6, "Password must be at least 6 characters"],
        select: false,
    },
    role: {
        type: String,
        enum: ["user", "admin"],
        default: "user",
    },
    suspendedAt: {
        type: Date,
        default: null,
    },
    onboardingStatus: {
        type: String,
        enum: ["pending_questionnaire", "pending_kyc", "under_review", "approved", "rejected"],
        default: "pending_kyc",
    },
    questionnaire: {
        type: Object,
        default: null,
    },
    personalDetails: {
        type: Object,
        default: null,
    },
    investorProfile: {
        type: Object,
        default: null,
    },
    compliance: {
        type: Object,
        default: null,
    },
    kycDocuments: {
        frontIdUrl: String,
        backIdUrl: String,
        selfieUrl: String,
        proofOfAddressUrl: String,
    },
    loginOtp: {
        hash: { type: String, select: false },
        expiresAt: Date,
        verifiedAt: Date,
        lastSentAt: Date,
    },
    initialCapital: {
        type: Number,
        default: 0,
    },
    accountGrowth: {
        type: Number,
        default: 0,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    twoFactorEnabled: {
        type: Boolean,
        default: false,
    },
    twoFactorMethod: {
        type: String,
        enum: ["email"],
        default: "email",
    },

    passwordResetOtp: {
        hash: { type: String, select: false },
        expiresAt: Date,
        lastSentAt: Date,
        verifiedAt: Date,
    },
    
    securityOtp: {
        hash: { type: String, select: false },
        expiresAt: Date,
        lastSentAt: Date,
        verifiedAt: Date,
        actionType: {
            type: String,
            enum: ["change_email", "change_password", "disable_2fa"],
        },
        pendingEmail: String,
        pendingPasswordHash: { type: String, select: false },
    },
});

export default mongoose.models.User || mongoose.model("User", UserSchema);
