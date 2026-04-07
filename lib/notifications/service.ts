/**
 * Central notification service.
 *
 * Usage:
 *   import { notifyEvent } from "@/lib/notifications/service";
 *
 *   notifyEvent({ type: "admin_new_registration", user, phone, country, timestamp: new Date() });
 *   notifyEvent({ type: "user_kyc_approved", user });
 *
 * All notifications are non-blocking — they are queued and sent asynchronously.
 * Failures are logged to NotificationLog and retryable via /api/notifications/retry.
 */

import { enqueueEmail, enqueueAdminEmail } from "./queue";
import { sendTelegram } from "./telegram";
import type { NotificationEvent } from "./types";

// ── Admin templates ──────────────────────────────────────────────────────────
import {
    adminNewRegistrationEmail,
    adminKycSubmittedEmail,
    adminDepositSubmittedEmail,
    adminWithdrawalSubmittedEmail,
} from "./templates/adminTemplates";

// ── User templates ───────────────────────────────────────────────────────────
import {
    userKycApprovedEmail,
    userKycDeniedEmail,
    userDepositConfirmedEmail,
    userDepositRejectedEmail,
    userWithdrawalSubmittedEmail,
    userWithdrawalApprovedEmail,
    userWithdrawalRejectedEmail,
    userWithdrawalCompletedEmail,
    userProfitAlertEmail,
    userAccountSuspendedEmail,
    userAccountRestoredEmail,
    userAccountDeletedEmail,
    userOtpEmail,
} from "./templates/userTemplates";

/**
 * Dispatch a notification event. Fires all required channels asynchronously.
 * Never throws — logging happens inside the queue/telegram modules.
 */
export function notifyEvent(event: NotificationEvent): void {
    try {
        dispatch(event);
    } catch (err) {
        // Defensive catch so this never propagates to API routes
        console.error("[Notifications] Dispatch error:", err);
    }
}

function dispatch(event: NotificationEvent): void {
    switch (event.type) {

        // ── Admin events ───────────────────────────────────────────────────

        case "admin_new_registration": {
            const email = adminNewRegistrationEmail(event);
            enqueueAdminEmail({
                type: event.type,
                email,
                metadata: { userId: event.user.id, text: email.text, html: email.html },
            });
            sendTelegram(event);
            break;
        }

        case "admin_kyc_submitted": {
            const email = adminKycSubmittedEmail(event);
            enqueueAdminEmail({
                type: event.type,
                email,
                metadata: { userId: event.user.id, text: email.text, html: email.html },
            });
            sendTelegram(event);
            break;
        }

        case "admin_deposit_submitted": {
            const email = adminDepositSubmittedEmail(event);
            enqueueAdminEmail({
                type: event.type,
                email,
                metadata: { userId: event.user.id, text: email.text, html: email.html },
            });
            sendTelegram(event);
            break;
        }

        case "admin_withdrawal_submitted": {
            const email = adminWithdrawalSubmittedEmail(event);
            enqueueAdminEmail({
                type: event.type,
                email,
                metadata: { userId: event.user.id, text: email.text, html: email.html },
            });
            sendTelegram(event);
            break;
        }

        // ── User events ────────────────────────────────────────────────────

        case "user_kyc_approved": {
            const email = userKycApprovedEmail(event);
            enqueueEmail({
                type: event.type,
                recipient: event.user.email,
                email,
                metadata: { userId: event.user.id, text: email.text, html: email.html },
            });
            break;
        }

        case "user_kyc_denied": {
            const email = userKycDeniedEmail(event);
            enqueueEmail({
                type: event.type,
                recipient: event.user.email,
                email,
                metadata: { userId: event.user.id, reason: event.reason, text: email.text, html: email.html },
            });
            break;
        }

        case "user_deposit_confirmed": {
            const email = userDepositConfirmedEmail(event);
            enqueueEmail({
                type: event.type,
                recipient: event.user.email,
                email,
                metadata: {
                    userId: event.user.id,
                    amountUsd: event.amountUsd,
                    balanceUsd: event.balanceUsd,
                    text: email.text,
                    html: email.html,
                },
            });
            break;
        }

        case "user_deposit_rejected": {
            const email = userDepositRejectedEmail(event);
            enqueueEmail({
                type: event.type,
                recipient: event.user.email,
                email,
                metadata: { userId: event.user.id, amountUsd: event.amountUsd, text: email.text, html: email.html },
            });
            break;
        }

        case "user_withdrawal_submitted": {
            const email = userWithdrawalSubmittedEmail(event);
            enqueueEmail({
                type: event.type,
                recipient: event.user.email,
                email,
                metadata: {
                    userId: event.user.id,
                    amountUsd: event.amountUsd,
                    referenceId: event.referenceId,
                    text: email.text,
                    html: email.html,
                },
            });
            break;
        }

        case "user_withdrawal_approved": {
            const email = userWithdrawalApprovedEmail(event);
            enqueueEmail({
                type: event.type,
                recipient: event.user.email,
                email,
                metadata: { userId: event.user.id, amountUsd: event.amountUsd, text: email.text, html: email.html },
            });
            break;
        }

        case "user_withdrawal_rejected": {
            const email = userWithdrawalRejectedEmail(event);
            enqueueEmail({
                type: event.type,
                recipient: event.user.email,
                email,
                metadata: {
                    userId: event.user.id,
                    amountUsd: event.amountUsd,
                    reason: event.reason,
                    text: email.text,
                    html: email.html,
                },
            });
            break;
        }

        case "user_withdrawal_completed": {
            const email = userWithdrawalCompletedEmail(event);
            enqueueEmail({
                type: event.type,
                recipient: event.user.email,
                email,
                metadata: { userId: event.user.id, amountUsd: event.amountUsd, text: email.text, html: email.html },
            });
            break;
        }

        case "user_profit_alert": {
            const email = userProfitAlertEmail(event);
            enqueueEmail({
                type: event.type,
                recipient: event.user.email,
                email,
                metadata: {
                    userId: event.user.id,
                    gainPct: event.gainPct,
                    gainUsd: event.gainUsd,
                    currentValue: event.currentValue,
                    text: email.text,
                    html: email.html,
                },
            });
            break;
        }

        case "user_account_suspended": {
            const email = userAccountSuspendedEmail(event);
            enqueueEmail({
                type: event.type,
                recipient: event.user.email,
                email,
                metadata: { userId: event.user.id, reason: event.reason, text: email.text, html: email.html },
            });
            break;
        }

        case "user_account_restored": {
            const email = userAccountRestoredEmail(event);
            enqueueEmail({
                type: event.type,
                recipient: event.user.email,
                email,
                metadata: { userId: event.user.id, text: email.text, html: email.html },
            });
            break;
        }

        case "user_account_deleted": {
            const email = userAccountDeletedEmail(event);
            enqueueEmail({
                type: event.type,
                recipient: event.user.email,
                email,
                metadata: { userId: event.user.id, text: email.text, html: email.html },
            });
            break;
        }

        case "user_otp": {
            const email = userOtpEmail(event);
            enqueueEmail({
                type: event.type,
                recipient: event.user.email,
                email,
                metadata: { text: email.text, html: email.html },
            });
            break;
        }

        default: {
            const _exhaustive: never = event;
            console.warn("[Notifications] Unhandled event type:", (_exhaustive as NotificationEvent).type);
        }
    }
}

// ── Profit alert threshold helper ────────────────────────────────────────────

/**
 * Check portfolio values against configured thresholds and fire a profit alert
 * if exceeded. Safe to call on every portfolio update — won't fire below threshold.
 *
 * Thresholds (env vars):
 *   PROFIT_ALERT_PCT  — percentage gain (default: 20)
 *   PROFIT_ALERT_USD  — fixed gain in USD (optional, any positive value)
 */
export function maybeNotifyProfitAlert(params: {
    user: { id: string; name: string; email: string };
    currentValue: number;
    investedCapital: number;
}): void {
    const { user, currentValue, investedCapital } = params;
    if (investedCapital <= 0 || currentValue <= investedCapital) return;

    const gainUsd = currentValue - investedCapital;
    const gainPct = (gainUsd / investedCapital) * 100;

    const thresholdPct = Number(process.env.PROFIT_ALERT_PCT ?? 20);
    const thresholdUsd = process.env.PROFIT_ALERT_USD
        ? Number(process.env.PROFIT_ALERT_USD)
        : null;

    const pctHit = Number.isFinite(thresholdPct) && gainPct >= thresholdPct;
    const usdHit = thresholdUsd !== null && Number.isFinite(thresholdUsd) && gainUsd >= thresholdUsd;

    if (!pctHit && !usdHit) return;

    notifyEvent({
        type: "user_profit_alert",
        user,
        currentValue,
        investedCapital,
        gainUsd,
        gainPct,
    });
}
