import { EMAIL_BRANDING } from "@/lib/branding";

// ─── Brand constants ──────────────────────────────────────────────────────────

const NAVY = "#0d1b2e";
const GOLD = "#c9a227";
const BRAND_NAME = EMAIL_BRANDING.headerTitle;

// ─── Base email wrapper ───────────────────────────────────────────────────────

export function baseTemplate(params: {
    subject: string;
    preheader?: string;
    body: string;
}): string {
    const preheaderHtml = params.preheader
        ? `<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;color:#f8f9fc;">${params.preheader}&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;</div>`
        : "";

    return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1.0">
  <meta name="x-apple-disable-message-reformatting">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <title>${escHtml(params.subject)}</title>
  <!--[if mso]><style>table{border-collapse:collapse;}td{font-family:Arial,sans-serif;}</style><![endif]-->
</head>
<body style="margin:0;padding:0;background-color:#f0f2f5;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;">
  ${preheaderHtml}
  <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background-color:#f0f2f5;min-width:100%;">
    <tr>
      <td align="center" style="padding:32px 16px;">

        <!-- Outer container 600px -->
        <table width="600" cellpadding="0" cellspacing="0" role="presentation" style="max-width:600px;width:100%;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">

          <!-- ── Header ─────────────────────────────────────────── -->
          <tr>
            <td style="background-color:${NAVY};padding:28px 40px 24px;text-align:center;">
              <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;color:${GOLD};font-size:22px;font-weight:700;letter-spacing:0.6px;">${BRAND_NAME}</div>
              <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;color:#637a94;font-size:11px;letter-spacing:0.4px;margin-top:4px;">${EMAIL_BRANDING.headerSubtitle}</div>
            </td>
          </tr>

          <!-- ── Content ────────────────────────────────────────── -->
          <tr>
            <td style="background-color:#ffffff;padding:40px 40px 32px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;color:#1c2333;font-size:14px;line-height:1.6;">
              ${params.body}
            </td>
          </tr>

          <!-- ── Footer ─────────────────────────────────────────── -->
          <tr>
            <td style="background-color:#f8f9fc;border-top:1px solid #e5e7eb;padding:20px 40px;text-align:center;">
              <p style="margin:0 0 6px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;color:#6b7280;font-size:12px;">This is an automated notification from ${BRAND_NAME}. Please do not reply.</p>
              <p style="margin:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;color:#9ca3af;font-size:11px;">${EMAIL_BRANDING.footerLineOne}</p>
              <p style="margin:2px 0 0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;color:#9ca3af;font-size:11px;">${EMAIL_BRANDING.footerLineTwo}</p>
            </td>
          </tr>

        </table>
        <!-- /Outer container -->

      </td>
    </tr>
  </table>
</body>
</html>`;
}

// ─── Layout helpers ───────────────────────────────────────────────────────────

export function escHtml(s: string): string {
    return s
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

export function heading(text: string): string {
    return `<h2 style="margin:0 0 8px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;color:${NAVY};font-size:20px;font-weight:700;">${text}</h2>`;
}

export function subheading(text: string): string {
    return `<p style="margin:0 0 24px;color:#6b7280;font-size:13px;">${text}</p>`;
}

export function bodyText(text: string): string {
    return `<p style="margin:0 0 16px;color:#374151;font-size:14px;line-height:1.65;">${text}</p>`;
}

export function greeting(name?: string | null): string {
    const safe = name ? escHtml(name) : null;
    return `<p style="margin:0 0 20px;color:#1c2333;font-size:15px;font-weight:500;">${safe ? `Hi ${safe},` : "Hi there,"}</p>`;
}

export function divider(): string {
    return `<hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0;">`;
}

export function infoTable(rows: string[]): string {
    const filtered = rows.filter(Boolean);
    if (!filtered.length) return "";
    return `<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;margin:20px 0;">
      ${filtered.join("")}
    </table>`;
}

export function infoRow(label: string, value: string, alt = false): string {
    const bg = alt ? "#f9fafb" : "#ffffff";
    return `<tr>
      <td style="background-color:${bg};padding:10px 16px;color:#6b7280;font-size:13px;white-space:nowrap;vertical-align:top;border-bottom:1px solid #f3f4f6;width:36%;">${label}</td>
      <td style="background-color:${bg};padding:10px 16px;color:#1c2333;font-size:13px;font-weight:500;vertical-align:top;border-bottom:1px solid #f3f4f6;">${value}</td>
    </tr>`;
}

export function monoValue(val: string): string {
    return `<code style="font-family:'Courier New',Courier,monospace;font-size:11px;background:#f3f4f6;padding:2px 6px;border-radius:3px;color:#374151;">${escHtml(val)}</code>`;
}

export function bigAmount(val: string): string {
    return `<strong style="color:${NAVY};font-size:18px;font-weight:700;">${escHtml(val)}</strong>`;
}

export function statusBadge(
    text: string,
    color: "green" | "red" | "amber" | "blue" | "gold"
): string {
    const palette: Record<string, { bg: string; fg: string }> = {
        green: { bg: "#dcfce7", fg: "#15803d" },
        red:   { bg: "#fee2e2", fg: "#b91c1c" },
        amber: { bg: "#fef3c7", fg: "#92400e" },
        blue:  { bg: "#dbeafe", fg: "#1d4ed8" },
        gold:  { bg: "#fef9e7", fg: "#92600a" },
    };
    const p = palette[color];
    return `<span style="display:inline-block;padding:4px 12px;border-radius:4px;background-color:${p.bg};color:${p.fg};font-size:11px;font-weight:700;letter-spacing:0.8px;text-transform:uppercase;">${escHtml(text)}</span>`;
}

export function alertBox(
    message: string,
    type: "info" | "success" | "warning" | "error"
): string {
    const styles: Record<string, { bg: string; border: string; color: string; icon: string }> = {
        info:    { bg: "#eff6ff", border: "#bfdbfe", color: "#1e40af", icon: "ℹ" },
        success: { bg: "#f0fdf4", border: "#bbf7d0", color: "#15803d", icon: "✓" },
        warning: { bg: "#fffbeb", border: "#fde68a", color: "#92400e", icon: "⚠" },
        error:   { bg: "#fef2f2", border: "#fecaca", color: "#991b1b", icon: "✕" },
    };
    const s = styles[type];
    return `<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin:16px 0;">
      <tr>
        <td style="background-color:${s.bg};border:1px solid ${s.border};border-radius:6px;padding:14px 16px;">
          <p style="margin:0;color:${s.color};font-size:13px;line-height:1.6;">
            <strong>${s.icon}</strong>&nbsp;&nbsp;${message}
          </p>
        </td>
      </tr>
    </table>`;
}

export function ctaButton(text: string, href: string): string {
    return `<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin:28px 0 12px;">
      <tr>
        <td align="center">
          <a href="${href}" style="display:inline-block;padding:13px 36px;background-color:${GOLD};color:${NAVY};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;font-size:14px;font-weight:700;text-decoration:none;border-radius:6px;letter-spacing:0.5px;">
            ${escHtml(text)}
          </a>
        </td>
      </tr>
    </table>`;
}

export function smallNote(text: string): string {
    return `<p style="margin:0;color:#9ca3af;font-size:12px;line-height:1.6;">${text}</p>`;
}

// ─── Utility ──────────────────────────────────────────────────────────────────

export function formatUsd(amount: number): string {
    return `$${amount.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
}

export function formatPct(pct: number): string {
    return `${pct >= 0 ? "+" : ""}${pct.toFixed(2)}%`;
}

export function formatDate(d: Date): string {
    return (
        d.toLocaleString("en-US", {
            dateStyle: "medium",
            timeStyle: "short",
            timeZone: "UTC",
        }) + " UTC"
    );
}
