import {
    baseTemplate,
    heading,
    subheading,
    infoTable,
    infoRow,
    monoValue,
    bigAmount,
    ctaButton,
    formatUsd,
    formatDate,
} from "./base";
import type {
    AdminNewRegistrationEvent,
    AdminKycSubmittedEvent,
    AdminDepositSubmittedEvent,
    AdminWithdrawalSubmittedEvent,
    RenderedEmail,
} from "../types";

const APP_URL =
    process.env.NEXTAUTH_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "https://localhost:3000";

// ─── New Account Registration ─────────────────────────────────────────────────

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

// ─── KYC Submitted ────────────────────────────────────────────────────────────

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

// ─── Deposit Submitted ────────────────────────────────────────────────────────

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

// ─── Withdrawal Submitted ─────────────────────────────────────────────────────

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
