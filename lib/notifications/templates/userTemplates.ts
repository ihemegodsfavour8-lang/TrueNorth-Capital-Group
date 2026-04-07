import {
    baseTemplate,
    heading,
    subheading,
    bodyText,
    greeting,
    divider,
    infoTable,
    infoRow,
    monoValue,
    bigAmount,
    statusBadge,
    alertBox,
    ctaButton,
    smallNote,
    formatUsd,
    formatPct,
    escHtml,
} from "./base";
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
} from "../types";
import { APP_NAME } from "@/lib/branding";

const APP_URL =
    process.env.NEXTAUTH_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "https://localhost:3000";

// ─── KYC Approved ─────────────────────────────────────────────────────────────

export function userKycApprovedEmail(event: UserKycApprovedEvent): RenderedEmail {
    const subject = `Your account is verified — Welcome to ${APP_NAME}`;
    const html = baseTemplate({
        subject,
        preheader: "Your identity verification is complete. You can now start investing.",
        body: `
          ${greeting(event.user.name)}
          <div style="text-align:center;margin:4px 0 20px;">
            <div style="display:inline-block;width:56px;height:56px;background-color:#f0fdf4;border-radius:50%;text-align:center;line-height:56px;font-size:26px;">✓</div>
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
          <div style="text-align:center;margin:8px 0 20px;">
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
          <div style="text-align:center;margin:8px 0 20px;">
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
          <div style="text-align:center;margin:8px 0 20px;">
            ${statusBadge("Request Received", "blue")}
          </div>
          ${heading("Withdrawal Request Submitted")}
          ${subheading("We have received your withdrawal request and it is under review.")}
          ${infoTable([
              infoRow("Amount Requested", bigAmount(formatUsd(event.amountUsd))),
              infoRow("Reference ID",     monoValue(event.referenceId), true),
              infoRow("Status",           "Pending Review"),
              infoRow("Processing Time",  "1–3 business days", true),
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
          <div style="text-align:center;margin:8px 0 20px;">
            ${statusBadge("Approved", "green")}
          </div>
          ${heading("Withdrawal Approved")}
          ${subheading("Your withdrawal request has been approved and is now being processed.")}
          ${infoTable([
              infoRow("Amount",  bigAmount(formatUsd(event.amountUsd))),
              infoRow("Status",  "Approved — Processing", true),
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
          <div style="text-align:center;margin:8px 0 20px;">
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
          <div style="text-align:center;margin:8px 0 20px;">
            ${statusBadge("Processed", "green")}
          </div>
          ${heading("Withdrawal Processed")}
          ${subheading("Your funds have been sent to your designated account.")}
          ${infoTable([
              infoRow("Amount Sent", bigAmount(formatUsd(event.amountUsd))),
              infoRow("Status",      "Completed", true),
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
          <div style="text-align:center;margin:8px 0 20px;">
            ${statusBadge(`${formatPct(event.gainPct)} Gain`, "gold")}
          </div>
          ${heading("Portfolio Milestone Reached")}
          ${subheading("Your portfolio has achieved a significant performance milestone.")}
          ${infoTable([
              infoRow("Current Value",    bigAmount(formatUsd(event.currentValue))),
              infoRow("Invested Capital", formatUsd(event.investedCapital), true),
              infoRow("Total Gain",       `<strong style="color:#15803d;">${formatUsd(event.gainUsd)}</strong>`),
              infoRow("Return",           `<strong style="color:#15803d;">${formatPct(event.gainPct)}</strong>`, true),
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
          <div style="text-align:center;margin:8px 0 20px;">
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
          <div style="text-align:center;margin:8px 0 20px;">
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

// ─── OTP Login Code ───────────────────────────────────────────────────────────

export function userOtpEmail(event: UserOtpEvent): RenderedEmail {
    const subject = "Your Login Verification Code";
    const html = baseTemplate({
        subject,
        preheader: "Your one-time verification code. Do not share this with anyone.",
        body: `
          ${greeting(event.user.name)}
          ${heading("Login Verification Code")}
          ${subheading("Enter the code below to complete your login.")}
          <div style="text-align:center;margin:28px 0;">
            <div style="display:inline-block;background-color:#f9fafb;border:2px solid #e5e7eb;border-radius:10px;padding:20px 48px;">
              <span style="font-family:'Courier New',Courier,monospace;font-size:36px;font-weight:700;color:#0d1b2e;letter-spacing:10px;">${escHtml(event.code)}</span>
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
        greeting(event.user.name).replace(/<[^>]+>/g, ""),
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
