import mongoose from "mongoose";

const ConversationSchema = new mongoose.Schema(
    {
        refId: {
            type: String,
            required: true,
            unique: true,
            index: true,
        },
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
        },
        guestId: {
            type: String,
            default: null,
            index: true,
        },
        name: {
            type: String,
            default: "Guest",
        },
        email: {
            type: String,
            default: "",
        },
        status: {
            type: String,
            enum: ["open", "assigned", "closed"],
            default: "open",
            index: true,
        },
        assignedToTelegramId: {
            type: String,
            default: null,
        },
        assignedToName: {
            type: String,
            default: null,
        },
        lastMessageAt: {
            type: Date,
            default: Date.now,
            index: true,
        },
    },
    {
        timestamps: true,
    }
);

export default mongoose.models.Conversation ||
    mongoose.model("Conversation", ConversationSchema);