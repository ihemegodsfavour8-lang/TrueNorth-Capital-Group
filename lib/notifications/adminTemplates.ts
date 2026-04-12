import type {
    AdminNewRegistrationEvent,
    AdminKycSubmittedEvent,
    AdminDepositSubmittedEvent,
    AdminWithdrawalSubmittedEvent,
    RenderedEmail,
} from "./types";
import { APP_NAME } from "@/lib/branding";

const APP_URL =
    process.env.NEXTAUTH_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "https://localhost:3000";

// ─── Helper functions (unchanged logic, improved styling) ───────────────────
export function formatUsd(amount: number): string {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);
}
export function formatDate(timestamp: number | string | Date): string {
    const date = new Date(timestamp);
    return new Intl.DateTimeFormat("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
    }).format(date);
}
export function escHtml(str: string): string {
    return str.replace(/[&<>]/g, function (m) {
        if (m === "&") return "&amp;";
        if (m === "<") return "&lt;";
        if (m === ">") return "&gt;";
        return m;
    });
}

// ─── Base email layout (consistent with user emails) ────────────────────────
function baseTemplate({ subject, preheader, body }: { subject: string; preheader: string; body: string }) {
    return `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${subject}</title>
<style>@import url('https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400;14..32,500;14..32,600;14..32,700&display=swap');</style>
</head>
<body style="margin:0;padding:24px 16px;background-color:#f4f6fa;font-family:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;">
<div style="max-width:600px;margin:0 auto;background-color:#ffffff;border-radius:24px;box-shadow:0 4px 12px rgba(0,0,0,0.05);overflow:hidden;">
  <div style="padding:32px 32px 24px;border-bottom:1px solid #eef2f6;">
    <div style="font-size:20px;font-weight:700;color:#0b2b3d;letter-spacing:-0.3px;">${APP_NAME} · Admin</div>
    <div style="font-size:13px;color:#5b6e8c;margin-top:4px;">Secure investment platform</div>
  </div>
  <div style="padding:32px 32px 40px;">
    ${body}
  </div>
  <div style="padding:24px 32px;background-color:#fafcff;border-top:1px solid #eef2f6;text-align:center;font-size:13px;color:#6c7a91;">
    <p style="margin:0 0 8px;">© ${new Date().getFullYear()} ${APP_NAME}. All rights reserved.</p>
    <p style="margin:0;">Admin notification — automated message</p>
  </div>
</div>
</body>
</html>`;
}

// ─── Reusable UI components (same as user emails) ───────────────────────────
function heading(text: string) {
    return `<h1 style="font-size:26px;font-weight:700;margin:0 0 8px;color:#0b2b3d;letter-spacing:-0.2px;">${text}</h1>`;
}
function subheading(text: string) {
    return `<p style="font-size:16px;color:#4a5b7a;margin:0 0 24px;line-height:1.4;">${text}</p>`;
}
function infoTable(rows: string[]) {
    return `<table style="width:100%;border-collapse:collapse;margin:24px 0 20px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #eef2f6;">${rows.join("")}<tr>`;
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
function ctaButton(text: string, url: string) {
    return `<div style="text-align:center;margin:32px 0 16px;"><a href="${url}" style="display:inline-block;background:#1e4b6e;color:#ffffff;font-weight:600;font-size:15px;padding:12px 28px;border-radius:40px;text-decoration:none;box-shadow:0 2px 4px rgba(0,0,0,0.05);">${text}</a></div>`;
}
function smallNote(text: string) {
    return `<p style="font-size:12px;color:#7e8c9e;margin:16px 0 0;line-height:1.4;">${text}</p>`;
}
function divider() {
    return `<hr style="border:0;height:1px;background:#eef2f6;margin:32px 0 24px;">`;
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

// ─── Email templates (unchanged content, improved UI) ───────────────────────

export function adminNewRegistrationEmail(
    event: AdminNewRegistrationEvent
): RenderedEmail {
    const subject = `[Admin] New Registration — ${event.user.name}`;
    const html = baseTemplate({
        subject,
        preheader: `${event.user.name} (${event.user.email}) has created a new account.`,
        body: `
          ${heading("New Account Registration")}
          ${subheading("A new user has signed up and is pending onboarding.")}
          ${infoTable([
              infoRow("User ID",   monoValue(event.user.id)),
              infoRow("Full Name", event.user.name, true),
              infoRow("Email",     event.user.email),
              event.phone   ? infoRow("Phone",   event.phone, true)   : "",
              event.country ? infoRow("Country", event.country)       : "",
              infoRow("Registered", formatDate(event.timestamp), true),
          ])}
          ${ctaButton("View User in Admin", `${APP_URL}/admin/users`)}
        `,
    });
    const text = [
        "New Account Registration",
        "",
        `User ID:    ${event.user.id}`,
        `Name:       ${event.user.name}`,
        `Email:      ${event.user.email}`,
        event.phone   ? `Phone:      ${event.phone}`   : null,
        event.country ? `Country:    ${event.country}` : null,
        `Registered: ${formatDate(event.timestamp)}`,
        "",
        `Admin: ${APP_URL}/admin/users`,
    ]
        .filter((l) => l !== null)
        .join("\n");
    return { subject, html, text };
}

export function adminKycSubmittedEmail(
    event: AdminKycSubmittedEvent
): RenderedEmail {
    const subject = `[Admin] KYC Submitted — ${event.user.name}`;
    const html = baseTemplate({
        subject,
        preheader: `${event.user.name} has submitted KYC documents and is awaiting review.`,
        body: `
          ${heading("KYC Submission Received")}
          ${subheading("A user has submitted identity documents for verification.")}
          ${infoTable([
              infoRow("User ID",      monoValue(event.user.id)),
              infoRow("Full Name",    event.user.name, true),
              infoRow("Email",        event.user.email),
              infoRow("Submitted At", formatDate(event.timestamp), true),
          ])}
          ${ctaButton("Review KYC Documents", `${APP_URL}/admin/kyc`)}
        `,
    });
    const text = [
        "KYC Submission Received",
        "",
        `User ID:   ${event.user.id}`,
        `Name:      ${event.user.name}`,
        `Email:     ${event.user.email}`,
        `Submitted: ${formatDate(event.timestamp)}`,
        "",
        `Review: ${APP_URL}/admin/kyc`,
    ].join("\n");
    return { subject, html, text };
}

export function adminDepositSubmittedEmail(
    event: AdminDepositSubmittedEvent
): RenderedEmail {
    const methodLabel =
        event.paymentMethod === "crypto"
            ? `${event.asset ?? "Crypto"} (${event.network ?? ""})`
            : "E-Transfer";
    const subject = `[Admin] Deposit ${formatUsd(event.amountUsd)} — ${event.user.name}`;
    const html = baseTemplate({
        subject,
        preheader: `${event.user.name} submitted a ${methodLabel} deposit for ${formatUsd(event.amountUsd)}.`,
        body: `
          ${heading("New Deposit Request")}
          ${subheading("A deposit has been submitted and is pending admin approval.")}
          ${infoTable([
              infoRow("User ID",    monoValue(event.user.id)),
              infoRow("Full Name",  event.user.name, true),
              infoRow("Email",      event.user.email),
              infoRow("Amount",     bigAmount(formatUsd(event.amountUsd)), true),
              infoRow("Method",     methodLabel),
              event.referenceId
                  ? infoRow("Reference ID", monoValue(event.referenceId), true)
                  : "",
              event.txHash
                  ? infoRow("Tx Hash", monoValue(event.txHash))
                  : "",
              infoRow("Submitted",  formatDate(event.timestamp), true),
          ])}
          ${ctaButton("Approve / Reject Deposit", `${APP_URL}/admin/deposits`)}
        `,
    });
    const text = [
        "New Deposit Request",
        "",
        `User ID:   ${event.user.id}`,
        `Name:      ${event.user.name}`,
        `Email:     ${event.user.email}`,
        `Amount:    ${formatUsd(event.amountUsd)}`,
        `Method:    ${methodLabel}`,
        event.referenceId ? `Reference: ${event.referenceId}` : null,
        event.txHash      ? `Tx Hash:   ${event.txHash}`      : null,
        `Submitted: ${formatDate(event.timestamp)}`,
        "",
        `Admin: ${APP_URL}/admin/deposits`,
    ]
        .filter((l) => l !== null)
        .join("\n");
    return { subject, html, text };
}

export function adminWithdrawalSubmittedEmail(
    event: AdminWithdrawalSubmittedEvent
): RenderedEmail {
    const subject = `[Admin] Withdrawal ${formatUsd(event.amountUsd)} — ${event.user.name}`;
    const html = baseTemplate({
        subject,
        preheader: `${event.user.name} has requested a withdrawal of ${formatUsd(event.amountUsd)}.`,
        body: `
          ${heading("Withdrawal Request")}
          ${subheading("A user has submitted a withdrawal request requiring your review.")}
          ${infoTable([
              infoRow("User ID",      monoValue(event.user.id)),
              infoRow("Full Name",    event.user.name, true),
              infoRow("Email",        event.user.email),
              infoRow("Amount",       bigAmount(formatUsd(event.amountUsd)), true),
              infoRow("Reference ID", monoValue(event.referenceId)),
              infoRow("Submitted",    formatDate(event.timestamp), true),
          ])}
          ${ctaButton("Review Withdrawal", `${APP_URL}/admin/withdrawals`)}
        `,
    });
    const text = [
        "Withdrawal Request",
        "",
        `User ID:   ${event.user.id}`,
        `Name:      ${event.user.name}`,
        `Email:     ${event.user.email}`,
        `Amount:    ${formatUsd(event.amountUsd)}`,
        `Reference: ${event.referenceId}`,
        `Submitted: ${formatDate(event.timestamp)}`,
        "",
        `Admin: ${APP_URL}/admin/withdrawals`,
    ].join("\n");
    return { subject, html, text };
}