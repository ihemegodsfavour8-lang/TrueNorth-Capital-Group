import type {
    UserKycApprovedEvent,
    UserKycDeniedEvent,
    UserDepositConfirmedEvent,
    UserDepositRejectedEvent,
    UserWithdrawalSubmittedEvent,
    UserWithdrawalApprovedEvent,
    UserWithdrawalRejectedEvent,
    UserWithdrawalCompletedEvent,
    UserProfitAlertEvent,
    UserAccountSuspendedEvent,
    UserAccountRestoredEvent,
    UserAccountDeletedEvent,
    UserOtpEvent,
    RenderedEmail,
} from "./types";
import { APP_NAME } from "@/lib/branding";

const APP_URL =
    process.env.NEXTAUTH_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "https://localhost:3000";

// ─── Helper formatting (unchanged) ──────────────────────────────────────────
export function formatUsd(amount: number): string {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);
}
export function formatPct(value: number): string {
    return `${value >= 0 ? "+" : ""}${value.toFixed(2)}%`;
}
export function escHtml(str: string): string {
    return str.replace(/[&<>]/g, function (m) {
        if (m === "&") return "&amp;";
        if (m === "<") return "&lt;";
        if (m === ">") return "&gt;";
        return m;
    });
}

// ─── Base email layout (improved) ───────────────────────────────────────────
function baseTemplate({ subject, preheader, body }: { subject: string; preheader: string; body: string }) {
    return `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${subject}</title>
<style>@import url('https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400;14..32,500;14..32,600;14..32,700&display=swap');</style>
</head>
<body style="margin:0;padding:24px 16px;background-color:#f4f6fa;font-family:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;">
<div style="max-width:600px;margin:0 auto;background-color:#ffffff;border-radius:24px;box-shadow:0 4px 12px rgba(0,0,0,0.05);overflow:hidden;">
  <div style="padding:32px 32px 24px;border-bottom:1px solid #eef2f6;">
    <div style="font-size:20px;font-weight:700;color:#0b2b3d;letter-spacing:-0.3px;">${APP_NAME}</div>
    <div style="font-size:13px;color:#5b6e8c;margin-top:4px;">Secure investment platform</div>
  </div>
  <div style="padding:32px 32px 40px;">
    ${body}
  </div>
  <div style="padding:24px 32px;background-color:#fafcff;border-top:1px solid #eef2f6;text-align:center;font-size:13px;color:#6c7a91;">
    <p style="margin:0 0 8px;">© ${new Date().getFullYear()} ${APP_NAME}. All rights reserved.</p>
    <p style="margin:0;">Need help? <a href="${APP_URL}/support" style="color:#1e4b6e;text-decoration:none;">Contact support</a></p>
  </div>
</div>
</body>
</html>`;
}

// ─── Reusable UI components (improved) ──────────────────────────────────────
function heading(text: string) {
    return `<h1 style="font-size:26px;font-weight:700;margin:0 0 8px;color:#0b2b3d;letter-spacing:-0.2px;">${text}</h1>`;
}
function subheading(text: string) {
    return `<p style="font-size:16px;color:#4a5b7a;margin:0 0 24px;line-height:1.4;">${text}</p>`;
}
function bodyText(text: string) {
    return `<p style="font-size:15px;line-height:1.5;color:#2c3e50;margin:0 0 20px;">${text}</p>`;
}
function greeting(name: string) {
    return `<p style="font-size:16px;font-weight:500;color:#0b2b3d;margin:0 0 24px;">Hello ${name},</p>`;
}
function divider() {
    return `<hr style="border:0;height:1px;background:#eef2f6;margin:32px 0 24px;">`;
}
function infoTable(rows: string[]) {
    return `<table style="width:100%;border-collapse:collapse;margin:24px 0 20px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #eef2f6;">${rows.join("")}</table>`;
}
function infoRow(label: string, value: string, alternate?: boolean) {
    const bg = alternate ? "#fafcff" : "#ffffff";
    return `<tr style="background:${bg};border-bottom:1px solid #eef2f6;"><td style="padding:14px 20px;font-size:14px;font-weight:500;color:#4a5b7a;width:40%;">${label}</td><td style="padding:14px 20px;font-size:15px;font-weight:500;color:#0b2b3d;text-align:right;">${value}</td></tr>`;
}
function monoValue(value: string) {
    return `<span style="font-family:'SF Mono',Monaco,'Courier New',monospace;background:#f1f4f9;padding:4px 10px;border-radius:40px;font-size:13px;letter-spacing:0.2px;">${value}</span>`;
}
function bigAmount(amount: string) {
    return `<span style="font-size:24px;font-weight:800;color:#0f5c3f;">${amount}</span>`;
}
function statusBadge(label: string, type: "green" | "red" | "blue" | "gold" | "warning") {
    const colors = {
        green: { bg: "#e6f7ec", text: "#0f5c3f" },
        red: { bg: "#feeceb", text: "#b91c1c" },
        blue: { bg: "#eef2ff", text: "#1e4b6e" },
        gold: { bg: "#fff6e0", text: "#b76e0b" },
        warning: { bg: "#fff2e0", text: "#b95b0d" },
    };
    const { bg, text } = colors[type] || colors.blue;
    return `<div style="display:inline-block;background:${bg};color:${text};font-size:13px;font-weight:600;padding:6px 14px;border-radius:40px;letter-spacing:0.2px;">${label}</div>`;
}
function alertBox(message: string, type: "success" | "error" | "warning" | "info") {
    const styles = {
        success: { bg: "#e6f7ec", border: "#b8e0c2", text: "#0f5c3f" },
        error: { bg: "#feeceb", border: "#f5c6cb", text: "#b91c1c" },
        warning: { bg: "#fff2e0", border: "#ffe0b3", text: "#b95b0d" },
        info: { bg: "#eef2ff", border: "#cddcff", text: "#1e4b6e" },
    };
    const s = styles[type];
    return `<div style="background:${s.bg};border-left:4px solid ${s.border};border-radius:12px;padding:16px 20px;margin:24px 0;font-size:14px;color:${s.text};line-height:1.45;">${message}</div>`;
}
function ctaButton(text: string, url: string) {
    return `<div style="text-align:center;margin:32px 0 16px;"><a href="${url}" style="display:inline-block;background:#1e4b6e;color:#ffffff;font-weight:600;font-size:15px;padding:12px 28px;border-radius:40px;text-decoration:none;box-shadow:0 2px 4px rgba(0,0,0,0.05);">${text}</a></div>`;
}
function smallNote(text: string) {
    return `<p style="font-size:12px;color:#7e8c9e;margin:16px 0 0;line-height:1.4;">${text}</p>`;
}

// ─── KYC Approved (improved checkmark icon) ──────────────────────────────────
export function userKycApprovedEmail(event: UserKycApprovedEvent): RenderedEmail {
    const subject = `Your account is verified — Welcome to ${APP_NAME}`;
    const html = baseTemplate({
        subject,
        preheader: "Your identity verification is complete. You can now start investing.",
        body: `
          ${greeting(event.user.name)}
          <div style="text-align:center;margin:8px 0 24px;">
            <div style="display:inline-flex;align-items:center;justify-content:center;width:64px;height:64px;background:#e6f7ec;border-radius:50%;">
              <span style="font-size:32px;">✓</span>
            </div>
          </div>
          ${heading("Account Verified")}
          ${subheading("Congratulations — your identity verification is complete.")}
          ${alertBox(
            "Your account is now fully active. You can fund your account and begin building your investment portfolio.",
            "success"
        )}
          ${bodyText(
            "Our team has reviewed and approved your submitted documents. You now have full access to the investment platform."
        )}
          ${ctaButton("Go to Dashboard", `${APP_URL}/dashboard`)}
          ${divider()}
          ${smallNote("If you did not initiate this request or have any concerns, please contact our support team immediately.")}
        `,
    });
    const text = [
        greeting(event.user.name).replace(/<[^>]+>/g, ""),
        "",
        "Your Account is Verified",
        "",
        "Congratulations! Your identity verification is complete.",
        "Your account is now active and you can fund your account and start investing.",
        "",
        `Dashboard: ${APP_URL}/dashboard`,
    ].join("\n");
    return { subject, html, text };
}

// ─── KYC Denied ───────────────────────────────────────────────────────────────
export function userKycDeniedEmail(event: UserKycDeniedEvent): RenderedEmail {
    const subject = "Action Required — KYC Verification Update";
    const html = baseTemplate({
        subject,
        preheader: "Your KYC submission requires attention. Please review and resubmit.",
        body: `
          ${greeting(event.user.name)}
          ${heading("Verification Update Required")}
          ${subheading("We were unable to complete verification of your submitted documents.")}
          ${bodyText(
            "Our compliance team has reviewed your KYC submission and additional action is required before your account can be approved."
        )}
          ${alertBox(
            event.reason
                ? `<strong>Reason:</strong> ${escHtml(event.reason)}`
                : "Please ensure your documents are clear, unexpired, and match the information provided during registration.",
            "warning"
        )}
          ${bodyText(
            "Please log in and resubmit your KYC documents addressing the issue above. Our team will review your new submission promptly."
        )}
          ${ctaButton("Resubmit Documents", `${APP_URL}/onboarding`)}
          ${divider()}
          ${smallNote("If you believe this decision was made in error or need assistance, please contact our support team.")}
        `,
    });
    const text = [
        greeting(event.user.name).replace(/<[^>]+>/g, ""),
        "",
        "KYC Verification — Update Required",
        "",
        "We were unable to complete verification of your identity documents.",
        event.reason ? `Reason: ${event.reason}` : "",
        "",
        "Please log in and resubmit your KYC documents.",
        `Resubmit: ${APP_URL}/onboarding`,
    ]
        .filter((l) => l !== null)
        .join("\n");
    return { subject, html, text };
}

// ─── Deposit Confirmed ────────────────────────────────────────────────────────
export function userDepositConfirmedEmail(
    event: UserDepositConfirmedEvent
): RenderedEmail {
    const subject = `Deposit Confirmed — ${formatUsd(event.amountUsd)} credited`;
    const html = baseTemplate({
        subject,
        preheader: `Your deposit of ${formatUsd(event.amountUsd)} has been credited to your account.`,
        body: `
          ${greeting(event.user.name)}
          <div style="text-align:center;margin:8px 0 24px;">
            ${statusBadge("Deposit Confirmed", "green")}
          </div>
          ${heading("Funds Successfully Credited")}
          ${subheading("Your deposit has been reviewed and credited to your investment account.")}
          ${infoTable([
            infoRow("Amount Credited", bigAmount(formatUsd(event.amountUsd))),
            typeof event.balanceUsd === "number"
                ? infoRow("Updated Balance", bigAmount(formatUsd(event.balanceUsd)), true)
                : "",
        ])}
          ${alertBox(
            "Your funds are now available. You can view your portfolio or contact us to discuss investment options.",
            "success"
        )}
          ${ctaButton("View Portfolio", `${APP_URL}/dashboard`)}
          ${divider()}
          ${smallNote("If you did not authorise this deposit, please contact our support team immediately.")}
        `,
    });
    const text = [
        greeting(event.user.name).replace(/<[^>]+>/g, ""),
        "",
        "Deposit Confirmed",
        "",
        `Amount Credited: ${formatUsd(event.amountUsd)}`,
        typeof event.balanceUsd === "number"
            ? `Updated Balance: ${formatUsd(event.balanceUsd)}`
            : "",
        "",
        `View Portfolio: ${APP_URL}/dashboard`,
    ]
        .filter((l) => l !== null)
        .join("\n");
    return { subject, html, text };
}

// ─── Deposit Rejected ─────────────────────────────────────────────────────────
export function userDepositRejectedEmail(
    event: UserDepositRejectedEvent
): RenderedEmail {
    const subject = `Deposit Update — ${formatUsd(event.amountUsd)}`;
    const html = baseTemplate({
        subject,
        preheader: `Your deposit of ${formatUsd(event.amountUsd)} could not be processed.`,
        body: `
          ${greeting(event.user.name)}
          <div style="text-align:center;margin:8px 0 24px;">
            ${statusBadge("Deposit Declined", "red")}
          </div>
          ${heading("Deposit Could Not Be Processed")}
          ${subheading("We were unable to verify or process your deposit request.")}
          ${infoTable([
            infoRow("Amount", bigAmount(formatUsd(event.amountUsd))),
            infoRow("Status", "Declined", true),
        ])}
          ${alertBox(
            "Please ensure your transaction details are correct. If the issue persists, contact our support team for assistance.",
            "error"
        )}
          ${ctaButton("Try Again", `${APP_URL}/dashboard/capital`)}
          ${divider()}
          ${smallNote("Our support team is available to help resolve any issues with your deposit.")}
        `,
    });
    const text = [
        greeting(event.user.name).replace(/<[^>]+>/g, ""),
        "",
        "Deposit Update",
        "",
        `Your deposit of ${formatUsd(event.amountUsd)} could not be processed.`,
        "Please contact our support team for assistance.",
        "",
        `Submit Again: ${APP_URL}/dashboard/capital`,
    ].join("\n");
    return { subject, html, text };
}

// ─── Withdrawal Submitted ─────────────────────────────────────────────────────
export function userWithdrawalSubmittedEmail(
    event: UserWithdrawalSubmittedEvent
): RenderedEmail {
    const subject = `Withdrawal Request Received — ${formatUsd(event.amountUsd)}`;
    const html = baseTemplate({
        subject,
        preheader: `Your withdrawal request for ${formatUsd(event.amountUsd)} has been received.`,
        body: `
          ${greeting(event.user.name)}
          <div style="text-align:center;margin:8px 0 24px;">
            ${statusBadge("Request Received", "blue")}
          </div>
          ${heading("Withdrawal Request Submitted")}
          ${subheading("We have received your withdrawal request and it is under review.")}
          ${infoTable([
            infoRow("Amount Requested", bigAmount(formatUsd(event.amountUsd))),
            infoRow("Reference ID", monoValue(event.referenceId), true),
            infoRow("Status", "Pending Review"),
            infoRow("Processing Time", "1–3 business days", true),
        ])}
          ${bodyText(
            "Our team will review your request and process the withdrawal within 1–3 business days. You will receive a confirmation email once the withdrawal has been processed."
        )}
          ${ctaButton("View Requests", `${APP_URL}/dashboard/capital`)}
          ${divider()}
          ${smallNote("If you did not submit this withdrawal request, please contact our support team immediately.")}
        `,
    });
    const text = [
        greeting(event.user.name).replace(/<[^>]+>/g, ""),
        "",
        "Withdrawal Request Received",
        "",
        `Amount:    ${formatUsd(event.amountUsd)}`,
        `Reference: ${event.referenceId}`,
        `Status:    Pending Review`,
        `Timeline:  1–3 business days`,
        "",
        `View Requests: ${APP_URL}/dashboard/capital`,
    ].join("\n");
    return { subject, html, text };
}

// ─── Withdrawal Approved ──────────────────────────────────────────────────────
export function userWithdrawalApprovedEmail(
    event: UserWithdrawalApprovedEvent
): RenderedEmail {
    const subject = `Withdrawal Approved — ${formatUsd(event.amountUsd)}`;
    const html = baseTemplate({
        subject,
        preheader: `Your withdrawal of ${formatUsd(event.amountUsd)} has been approved and is being processed.`,
        body: `
          ${greeting(event.user.name)}
          <div style="text-align:center;margin:8px 0 24px;">
            ${statusBadge("Approved", "green")}
          </div>
          ${heading("Withdrawal Approved")}
          ${subheading("Your withdrawal request has been approved and is now being processed.")}
          ${infoTable([
            infoRow("Amount", bigAmount(formatUsd(event.amountUsd))),
            infoRow("Status", "Approved", true),
        ])}
          ${alertBox(
            "Funds will be sent to your designated account. Processing typically completes within 1–2 business days.",
            "success"
        )}
          ${ctaButton("View Dashboard", `${APP_URL}/dashboard`)}
          ${divider()}
          ${smallNote("If you have questions about your withdrawal, please contact our support team.")}
        `,
    });
    const text = [
        greeting(event.user.name).replace(/<[^>]+>/g, ""),
        "",
        "Withdrawal Approved",
        "",
        `Amount: ${formatUsd(event.amountUsd)}`,
        "Status: Approved — Processing",
        "",
        "Funds will be sent to your designated account within 1–2 business days.",
        "",
        `Dashboard: ${APP_URL}/dashboard`,
    ].join("\n");
    return { subject, html, text };
}

// ─── Withdrawal Rejected ──────────────────────────────────────────────────────
export function userWithdrawalRejectedEmail(
    event: UserWithdrawalRejectedEvent
): RenderedEmail {
    const subject = `Withdrawal Request Update — ${formatUsd(event.amountUsd)}`;
    const html = baseTemplate({
        subject,
        preheader: `Your withdrawal request for ${formatUsd(event.amountUsd)} could not be approved.`,
        body: `
          ${greeting(event.user.name)}
          <div style="text-align:center;margin:8px 0 24px;">
            ${statusBadge("Not Approved", "red")}
          </div>
          ${heading("Withdrawal Not Approved")}
          ${subheading("We were unable to approve your withdrawal request.")}
          ${infoTable([
            infoRow("Amount", bigAmount(formatUsd(event.amountUsd))),
            infoRow("Status", "Declined", true),
            event.reason
                ? infoRow("Reason", escHtml(event.reason))
                : "",
        ])}
          ${bodyText(
            "If you believe this decision was made in error or would like to discuss your options, please contact our support team. Your funds remain safely in your account."
        )}
          ${ctaButton("Contact Support", `${APP_URL}/dashboard`)}
          ${divider()}
          ${smallNote("Your account balance has not been affected by this decision.")}
        `,
    });
    const text = [
        greeting(event.user.name).replace(/<[^>]+>/g, ""),
        "",
        "Withdrawal Not Approved",
        "",
        `Amount: ${formatUsd(event.amountUsd)}`,
        `Status: Declined`,
        event.reason ? `Reason: ${event.reason}` : "",
        "",
        "Your account balance has not been affected.",
        `Contact Support: ${APP_URL}/dashboard`,
    ]
        .filter((l) => l !== null)
        .join("\n");
    return { subject, html, text };
}

// ─── Withdrawal Completed ─────────────────────────────────────────────────────
export function userWithdrawalCompletedEmail(
    event: UserWithdrawalCompletedEvent
): RenderedEmail {
    const subject = `Withdrawal Processed — ${formatUsd(event.amountUsd)}`;
    const html = baseTemplate({
        subject,
        preheader: `Your withdrawal of ${formatUsd(event.amountUsd)} has been processed and sent.`,
        body: `
          ${greeting(event.user.name)}
          <div style="text-align:center;margin:8px 0 24px;">
            ${statusBadge("Processed", "green")}
          </div>
          ${heading("Withdrawal Processed")}
          ${subheading("Your funds have been sent to your designated account.")}
          ${infoTable([
            infoRow("Amount Sent", bigAmount(formatUsd(event.amountUsd))),
            infoRow("Status", "Completed", true),
        ])}
          ${alertBox(
            "Your withdrawal has been successfully processed. Please allow time for funds to appear depending on your payment method and institution.",
            "success"
        )}
          ${ctaButton("View Transaction History", `${APP_URL}/dashboard/transactions`)}
          ${divider()}
          ${smallNote("If you have not received your funds within the expected timeframe, please contact our support team.")}
        `,
    });
    const text = [
        greeting(event.user.name).replace(/<[^>]+>/g, ""),
        "",
        "Withdrawal Processed",
        "",
        `Amount Sent: ${formatUsd(event.amountUsd)}`,
        "Status: Completed",
        "",
        "Please allow time for funds to appear in your account.",
        `Transactions: ${APP_URL}/dashboard/transactions`,
    ].join("\n");
    return { subject, html, text };
}

// ─── Profit Alert ─────────────────────────────────────────────────────────────
export function userProfitAlertEmail(event: UserProfitAlertEvent): RenderedEmail {
    const subject = `Portfolio Milestone — ${formatPct(event.gainPct)} Gain`;
    const html = baseTemplate({
        subject,
        preheader: `Your portfolio has reached a significant gain of ${formatPct(event.gainPct)} (${formatUsd(event.gainUsd)}).`,
        body: `
          ${greeting(event.user.name)}
          <div style="text-align:center;margin:8px 0 24px;">
            ${statusBadge(`${formatPct(event.gainPct)} Gain`, "gold")}
          </div>
          ${heading("Portfolio Milestone Reached")}
          ${subheading("Your portfolio has achieved a significant performance milestone.")}
          ${infoTable([
            infoRow("Current Value", bigAmount(formatUsd(event.currentValue))),
            infoRow("Invested Capital", formatUsd(event.currentValue - event.gainUsd), true),
            infoRow("Total Gain", `<strong style="color:#0f5c3f;">${formatUsd(event.gainUsd)}</strong>`),
            infoRow("Return", `<strong style="color:#0f5c3f;">${formatPct(event.gainPct)}</strong>`, true),
        ])}
          ${alertBox(
            "This is a performance update, not financial advice. Please review your investment strategy with our team if you would like to discuss options.",
            "info"
        )}
          ${ctaButton("View Full Portfolio", `${APP_URL}/dashboard/portfolio`)}
          ${divider()}
          ${smallNote("Portfolio values are calculated based on your invested capital and current holdings. Past performance is not indicative of future results.")}
        `,
    });
    const text = [
        greeting(event.user.name).replace(/<[^>]+>/g, ""),
        "",
        `Portfolio Milestone — ${formatPct(event.gainPct)} Gain`,
        "",
        `Current Value:    ${formatUsd(event.currentValue)}`,
        `Invested Capital: ${formatUsd(event.investedCapital)}`,
        `Total Gain:       ${formatUsd(event.gainUsd)}`,
        `Return:           ${formatPct(event.gainPct)}`,
        "",
        `View Portfolio: ${APP_URL}/dashboard/portfolio`,
    ].join("\n");
    return { subject, html, text };
}

// ─── Account Suspended ────────────────────────────────────────────────────────
export function userAccountSuspendedEmail(
    event: UserAccountSuspendedEvent
): RenderedEmail {
    const subject = "Important — Your Account Has Been Suspended";
    const html = baseTemplate({
        subject,
        preheader: "Your account access has been temporarily suspended.",
        body: `
          ${greeting(event.user.name)}
          <div style="text-align:center;margin:8px 0 24px;">
            ${statusBadge("Account Suspended", "red")}
          </div>
          ${heading("Account Access Suspended")}
          ${subheading("Your account has been temporarily suspended pending review.")}
          ${alertBox(
            event.reason
                ? `<strong>Reason:</strong> ${escHtml(event.reason)}`
                : "Your account has been suspended. Please contact our support team for further information.",
            "error"
        )}
          ${bodyText(
            "While your account is suspended, you will not be able to log in or access your portfolio. Your funds remain safe and secure."
        )}
          ${bodyText(
            "To resolve this issue and restore access to your account, please contact our support team. We are committed to resolving this as quickly as possible."
        )}
          ${divider()}
          ${smallNote("If you believe this action was taken in error, please contact our compliance team immediately.")}
        `,
    });
    const text = [
        greeting(event.user.name).replace(/<[^>]+>/g, ""),
        "",
        "Account Access Suspended",
        "",
        event.reason ? `Reason: ${event.reason}` : "Your account has been suspended.",
        "",
        "Please contact our support team to resolve this issue.",
        "Your funds remain safe.",
    ]
        .filter((l) => l !== null)
        .join("\n");
    return { subject, html, text };
}

// ─── Account Restored ─────────────────────────────────────────────────────────
export function userAccountRestoredEmail(
    event: UserAccountRestoredEvent
): RenderedEmail {
    const subject = "Account Access Restored";
    const html = baseTemplate({
        subject,
        preheader: "Your account access has been restored. You can now log in.",
        body: `
          ${greeting(event.user.name)}
          <div style="text-align:center;margin:8px 0 24px;">
            ${statusBadge("Access Restored", "green")}
          </div>
          ${heading("Account Access Restored")}
          ${subheading("Your account has been reviewed and access has been reinstated.")}
          ${alertBox(
            "Your account is now fully active. You can log in and access your portfolio.",
            "success"
        )}
          ${ctaButton("Log In Now", `${APP_URL}/login`)}
          ${divider()}
          ${smallNote("If you experience any issues accessing your account, please contact our support team.")}
        `,
    });
    const text = [
        greeting(event.user.name).replace(/<[^>]+>/g, ""),
        "",
        "Account Access Restored",
        "",
        "Your account has been reviewed and access has been reinstated.",
        "You can now log in and access your portfolio.",
        "",
        `Log In: ${APP_URL}/login`,
    ].join("\n");
    return { subject, html, text };
}

// ─── Account Deleted ──────────────────────────────────────────────────────────
export function userAccountDeletedEmail(
    event: UserAccountDeletedEvent
): RenderedEmail {
    const subject = `Account Deletion Confirmed — ${APP_NAME}`;
    const html = baseTemplate({
        subject,
        preheader: "This confirms that your account has been permanently deleted.",
        body: `
          ${greeting(event.user.name)}
          ${heading("Account Deleted")}
          ${subheading("This is a final confirmation that your account has been permanently deleted.")}
          ${bodyText(
            `All personal data, portfolio records, and account information associated with your ${APP_NAME} account have been permanently removed from our systems in accordance with our data retention policy.`
        )}
          ${alertBox(
            "This action is irreversible. If you wish to create a new account in the future, you will need to register again.",
            "info"
        )}
          ${divider()}
          ${smallNote("If you believe this was done in error, please contact our support team as soon as possible.")}
        `,
    });
    const text = [
        greeting(event.user.name).replace(/<[^>]+>/g, ""),
        "",
        "Account Deletion Confirmed",
        "",
        `Your ${APP_NAME} account has been permanently deleted.`,
        "All personal data and account information have been removed.",
        "",
        "If this was done in error, please contact our support team.",
    ].join("\n");
    return { subject, html, text };
}

// ─── OTP Login Code (improved code box) ──────────────────────────────────────
export function userOtpEmail(event: UserOtpEvent): RenderedEmail {
    const subject = "Your Login Verification Code";
    const html = baseTemplate({
        subject,
        preheader: "Your one-time verification code. Do not share this with anyone.",
        body: `
          ${greeting(event.user.name ?? "Client")}
          ${heading("Login Verification Code")}
          ${subheading("Enter the code below to complete your login.")}
          <div style="text-align:center;margin:24px 0 32px;">
            <div style="display:inline-block;background:#f4f6fa;border-radius:20px;padding:16px 32px;border:1px solid #e2e8f0;">
              <span style="font-family:'SF Mono',Monaco,'Courier New',monospace;font-size:36px;font-weight:700;color:#0b2b3d;letter-spacing:8px;">${escHtml(event.code)}</span>
            </div>
          </div>
          ${alertBox(
            "This code expires in <strong>10 minutes</strong>. Do not share it with anyone — our team will never ask for this code.",
            "warning"
        )}
          ${bodyText(
            "If you did not attempt to log in, please secure your account immediately by changing your password."
        )}
          ${divider()}
          ${smallNote("For your security, this code is single-use and will expire after 10 minutes.")}
        `,
    });
    const text = [
        greeting(event.user.name ?? "Client").replace(/<[^>]+>/g, ""),
        "",
        "Your Login Verification Code",
        "",
        `Code: ${event.code}`,
        "",
        "This code expires in 10 minutes.",
        "Do not share this code with anyone.",
        "",
        "If you did not attempt to log in, please change your password immediately.",
    ].join("\n");
    return { subject, html, text };
}