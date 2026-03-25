import { sendMail } from "@/lib/mailer";
import { notifyAdminEmail } from "@/lib/adminNotify";

type UserTarget = {
    email: string;
    name?: string | null;
};

function greeting(name?: string | null) {
    return name ? `Hi ${name},` : "Hi,";
}

async function sendTelegram(text: string) {
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;
    if (!botToken || !chatId) return;
    await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chatId, text }),
    }).catch(() => null);
}

export async function notifyAdminEvent(subject: string, text: string) {
    await notifyAdminEmail({ subject, text });
    await sendTelegram(`[ADMIN EVENT] ${subject}\n\n${text}`);
}

export async function notifyUserKycStatus(params: {
    user: UserTarget;
    status: "approved" | "rejected";
    reason?: string;
}) {
    const subject = params.status === "approved" ? "Your account has been verified" : "Your KYC review requires updates";
    const text =
        params.status === "approved"
            ? `${greeting(params.user.name)}\n\nYour account has been verified. You can now fund your account and start investing.\n`
            : `${greeting(params.user.name)}\n\nYour KYC submission requires updates before approval.${params.reason ? `\nReason: ${params.reason}` : ""}\n`;
    await sendMail({ to: params.user.email, subject, text });
}

export async function notifyUserDepositStatus(params: {
    user: UserTarget;
    amountUsd: number;
    status: "approved" | "rejected";
    balanceUsd?: number;
}) {
    const subject = params.status === "approved" ? "Deposit confirmed" : "Deposit update";
    const text =
        params.status === "approved"
            ? `${greeting(params.user.name)}\n\nYour deposit of $${params.amountUsd.toFixed(2)} has been credited to your account.${typeof params.balanceUsd === "number" ? `\nUpdated balance: $${params.balanceUsd.toFixed(2)}` : ""}\n`
            : `${greeting(params.user.name)}\n\nYour deposit request for $${params.amountUsd.toFixed(2)} was declined. Please contact support for assistance.\n`;
    await sendMail({ to: params.user.email, subject, text });
}

export async function notifyUserWithdrawalStatus(params: {
    user: UserTarget;
    amountUsd: number;
    status: "submitted" | "approved" | "rejected" | "completed";
    reason?: string;
}) {
    const statusLabel = params.status === "completed" ? "processed" : params.status;
    const subject = `Withdrawal ${statusLabel}`;
    let text = `${greeting(params.user.name)}\n\nYour withdrawal request for $${params.amountUsd.toFixed(2)} is ${statusLabel}.`;
    if (params.status === "submitted") text += `\nExpected processing window: 1-3 business days.`;
    if (params.status === "rejected" && params.reason) text += `\nReason: ${params.reason}`;
    text += "\n";
    await sendMail({ to: params.user.email, subject, text });
}

export async function notifyUserAccountSuspension(params: {
    user: UserTarget;
    suspended: boolean;
}) {
    const subject = params.suspended ? "Account access suspended" : "Account access restored";
    const text = params.suspended
        ? `${greeting(params.user.name)}\n\nYour account access has been suspended. Please contact support for next steps.\n`
        : `${greeting(params.user.name)}\n\nYour account access has been restored.\n`;
    await sendMail({ to: params.user.email, subject, text });
}

export async function notifyUserAccountDeleted(params: {
    user: UserTarget;
}) {
    const subject = "Account deletion confirmation";
    const text = `${greeting(params.user.name)}\n\nThis is a final confirmation that your account has been deleted.\n`;
    await sendMail({ to: params.user.email, subject, text });
}

