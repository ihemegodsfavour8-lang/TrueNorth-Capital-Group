/**
 * Notification queue — MongoDB-backed, serverless-compatible.
 *
 * Design:
 *  • enqueue() creates a NotificationLog entry and fires the send Promise
 *    without blocking the caller (fire-and-forget).
 *  • On success the log is marked "sent"; on failure it is marked "failed".
 *  • Failed entries with remaining attempts can be retried via
 *    /api/notifications/retry (cron or manual).
 *
 * Upgrading to BullMQ:
 *  Replace enqueue() with a BullMQ job add, and run the worker in a
 *  standalone process (worker.ts). The NotificationLog schema stays the same.
 */

import dbConnect from "@/lib/mongodb";
import { sendMail } from "@/lib/mailer";
import NotificationLog from "@/models/NotificationLog";
import type { RenderedEmail } from "./types";

export interface EnqueueEmailParams {
    type: string;
    recipient: string;
    email: RenderedEmail;
    metadata?: Record<string, unknown>;
}

/**
 * Enqueue an email notification. Creates a log entry and fires the send
 * asynchronously — does not block or throw to the caller.
 */
export function enqueueEmail(params: EnqueueEmailParams): void {
    void (async () => {
        await dbConnect();

        const log = await NotificationLog.create({
            type: params.type,
            channel: "email",
            recipient: params.recipient,
            subject: params.email.subject,
            status: "pending",
            attempts: 0,
            maxAttempts: 3,
            metadata: params.metadata,
        });

        try {
            await sendMail({
                to: params.recipient,
                subject: params.email.subject,
                text: params.email.text,
                html: params.email.html,
            });
            await NotificationLog.findByIdAndUpdate(log._id, {
                status: "sent",
                sentAt: new Date(),
                lastAttemptAt: new Date(),
                $inc: { attempts: 1 },
            });
        } catch (err) {
            console.error(`[Notifications] Failed to send "${params.type}" to ${params.recipient}:`, err);
            await NotificationLog.findByIdAndUpdate(log._id, {
                status: "failed",
                error: err instanceof Error ? err.message : String(err),
                lastAttemptAt: new Date(),
                $inc: { attempts: 1 },
            });
        }
    })();
}

/**
 * Enqueue an email to all admin recipients from the ADMIN_EMAILS env var.
 * Each recipient gets its own log entry.
 */
export function enqueueAdminEmail(params: Omit<EnqueueEmailParams, "recipient">): void {
    const raw = process.env.ADMIN_EMAILS || process.env.ADMIN_EMAIL || "";
    const recipients = raw
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

    if (recipients.length === 0) {
        if (process.env.NODE_ENV === "production") {
            console.error("[Notifications] ADMIN_EMAILS is not configured. Admin notification dropped:", params.type);
        } else {
            console.log(`[Notifications MOCK] Admin email — ${params.email.subject}\n${params.email.text}`);
        }
        return;
    }

    for (const recipient of recipients) {
        enqueueEmail({ ...params, recipient });
    }
}

/**
 * Retry a single failed NotificationLog entry.
 * Returns true if the send succeeded.
 */
export async function retryEmailNotification(logId: string): Promise<boolean> {
    await dbConnect();
    const log = await NotificationLog.findById(logId);
    if (!log || log.channel !== "email" || log.status === "sent") return false;
    if (log.attempts >= log.maxAttempts) return false;

    try {
        await sendMail({
            to: log.recipient,
            subject: log.subject,
            // On retry we can only send the subject as plain text unless we
            // persist the body. To enable full retry, store html/text in metadata.
            text: String((log.metadata as Record<string, unknown>)?.text ?? log.subject),
            html: (log.metadata as Record<string, unknown>)?.html as string | undefined,
        });
        await NotificationLog.findByIdAndUpdate(log._id, {
            status: "sent",
            sentAt: new Date(),
            lastAttemptAt: new Date(),
            $inc: { attempts: 1 },
        });
        return true;
    } catch (err) {
        await NotificationLog.findByIdAndUpdate(log._id, {
            status: "failed",
            error: err instanceof Error ? err.message : String(err),
            lastAttemptAt: new Date(),
            $inc: { attempts: 1 },
        });
        return false;
    }
}
