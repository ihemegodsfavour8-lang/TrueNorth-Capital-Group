import dbConnect from "@/lib/mongodb";
import NotificationLog from "@/models/NotificationLog";
import type { NotificationEvent } from "./types";

async function rawSendTelegram(text: string): Promise<void> {
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;
    if (!botToken || !chatId) return;
    const res = await fetch(
        `https://api.telegram.org/bot${botToken}/sendMessage`,
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML" }),
        }
    );
    if (!res.ok) {
        const body = await res.text().catch(() => "");
        throw new Error(`Telegram API error ${res.status}: ${body}`);
    }
}

function formatUsd(n: number) {
    return `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function buildTelegramText(event: NotificationEvent): string | null {
    switch (event.type) {
        case "admin_new_registration":
            return [
                `🆕 <b>New Registration</b>`,
                `👤 ${event.user.name}`,
                `📧 ${event.user.email}`,
                event.phone   ? `📱 ${event.phone}`   : null,
                event.country ? `🌍 ${event.country}` : null,
                `🆔 ${event.user.id}`,
            ].filter(Boolean).join("\n");

        case "admin_kyc_submitted":
            return [
                `📋 <b>KYC Submitted</b>`,
                `👤 ${event.user.name}`,
                `📧 ${event.user.email}`,
                `🆔 ${event.user.id}`,
            ].join("\n");

        case "admin_deposit_submitted": {
            const method =
                event.paymentMethod === "crypto"
                    ? `${event.asset ?? "Crypto"} (${event.network ?? ""})`
                    : "E-Transfer";
            return [
                `💰 <b>Deposit Request</b>`,
                `👤 ${event.user.name}`,
                `📧 ${event.user.email}`,
                `💵 ${formatUsd(event.amountUsd)}`,
                `🔗 ${method}`,
                event.referenceId ? `🔖 ${event.referenceId}` : null,
                `🆔 ${event.user.id}`,
            ].filter(Boolean).join("\n");
        }

        case "admin_withdrawal_submitted":
            return [
                `💸 <b>Withdrawal Request</b>`,
                `👤 ${event.user.name}`,
                `📧 ${event.user.email}`,
                `💵 ${formatUsd(event.amountUsd)}`,
                `🔖 ${event.referenceId}`,
                `🆔 ${event.user.id}`,
            ].join("\n");

        default:
            return null;
    }
}

export function sendTelegram(event: NotificationEvent): void {
    const text = buildTelegramText(event);
    if (!text) return;

    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;
    if (!botToken || !chatId) return;

    void (async () => {
        await dbConnect();
        const log = await NotificationLog.create({
            type: event.type,
            channel: "telegram",
            recipient: chatId,
            subject: `[Telegram] ${event.type}`,
            status: "pending",
            attempts: 0,
            maxAttempts: 3,
            metadata: { eventType: event.type },
        });

        try {
            await rawSendTelegram(text);
            await NotificationLog.findByIdAndUpdate(log._id, {
                status: "sent",
                sentAt: new Date(),
                lastAttemptAt: new Date(),
                $inc: { attempts: 1 },
            });
        } catch (err) {
            await NotificationLog.findByIdAndUpdate(log._id, {
                status: "failed",
                error: err instanceof Error ? err.message : String(err),
                lastAttemptAt: new Date(),
                $inc: { attempts: 1 },
            });
        }
    })();
}

export async function retryTelegramNotification(logId: string): Promise<boolean> {
    await dbConnect();
    const log = await NotificationLog.findById(logId);
    if (!log || log.channel !== "telegram" || log.status === "sent") return false;
    if (log.attempts >= log.maxAttempts) return false;

    try {
        // Re-derive text from stored metadata; for retry we re-send the subject as fallback
        const fallbackText = log.subject;
        await rawSendTelegram(fallbackText);
        await NotificationLog.findByIdAndUpdate(log._id, {
            status: "sent",
            sentAt: new Date(),
            lastAttemptAt: new Date(),
            $inc: { attempts: 1 },
        });
        return true;
    } catch (err) {
        const next = log.attempts + 1 >= log.maxAttempts ? "failed" : "failed";
        await NotificationLog.findByIdAndUpdate(log._id, {
            status: next,
            error: err instanceof Error ? err.message : String(err),
            lastAttemptAt: new Date(),
            $inc: { attempts: 1 },
        });
        return false;
    }
}
