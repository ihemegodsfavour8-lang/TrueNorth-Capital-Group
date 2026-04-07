import mongoose, { Schema, Document, Model } from "mongoose";

export type NotificationStatus = "pending" | "sent" | "failed";
export type NotificationChannel = "email" | "telegram";

export interface INotificationLog extends Document {
    type: string;
    channel: NotificationChannel;
    recipient: string;
    subject: string;
    status: NotificationStatus;
    attempts: number;
    maxAttempts: number;
    lastAttemptAt?: Date;
    sentAt?: Date;
    error?: string;
    metadata?: Record<string, unknown>;
    createdAt: Date;
    updatedAt: Date;
}

const schema = new Schema<INotificationLog>(
    {
        type: { type: String, required: true, index: true },
        channel: {
            type: String,
            enum: ["email", "telegram"],
            required: true,
        },
        recipient: { type: String, required: true },
        subject: { type: String, required: true },
        status: {
            type: String,
            enum: ["pending", "sent", "failed"],
            default: "pending",
            index: true,
        },
        attempts: { type: Number, default: 0 },
        maxAttempts: { type: Number, default: 3 },
        lastAttemptAt: { type: Date },
        sentAt: { type: Date },
        error: { type: String },
        metadata: { type: Schema.Types.Mixed },
    },
    { timestamps: true }
);

// Compound index for retry queries: find failed/pending with remaining attempts
schema.index({ status: 1, attempts: 1, createdAt: -1 });

const NotificationLog: Model<INotificationLog> =
    mongoose.models.NotificationLog ||
    mongoose.model<INotificationLog>("NotificationLog", schema);

export default NotificationLog;
