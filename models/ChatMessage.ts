import mongoose from "mongoose";

const ChatMessageSchema = new mongoose.Schema(
    {
        conversationId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Conversation",
            required: true,
            index: true,
        },
        senderType: {
            type: String,
            enum: ["user", "staff", "system"],
            required: true,
        },
        senderName: {
            type: String,
            default: "",
        },
        body: {
            type: String,
            required: true,
            trim: true,
        },
        readAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

export default mongoose.models.ChatMessage ||
    mongoose.model("ChatMessage", ChatMessageSchema);