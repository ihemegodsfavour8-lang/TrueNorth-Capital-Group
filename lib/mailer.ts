import nodemailer from "nodemailer";

type SendMailPayload = {
    to: string | string[];
    subject: string;
    text: string;
    html?: string;
};

let transporter: nodemailer.Transporter | null = null;

function isProduction() {
    return process.env.NODE_ENV === "production";
}

function hasMailerEnv() {
    return Boolean(
        process.env.SMTP_HOST &&
            process.env.SMTP_USER &&
            process.env.SMTP_PASS &&
            process.env.EMAIL_FROM
    );
}

function getTransporter() {
    if (transporter) return transporter;

    const host = process.env.SMTP_HOST;
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;
    const port = Number(process.env.SMTP_PORT || 465);
    const secure =
        process.env.SMTP_SECURE === "true" ||
        process.env.SMTP_SECURE === "1" ||
        (process.env.SMTP_SECURE == null && port === 465);

    if (!host || !user || !pass) return null;

    transporter = nodemailer.createTransport({
        host,
        port,
        secure,
        auth: {
            user,
            pass,
        },
    });
    return transporter;
}

export function assertMailerConfigured() {
    if (hasMailerEnv()) return;
    const msg =
        "SMTP is not fully configured. Required: SMTP_HOST, SMTP_USER, SMTP_PASS, EMAIL_FROM.";
    if (isProduction()) {
        throw new Error(msg);
    }
    console.log(`[EMAIL MOCK] ${msg}`);
}

export async function sendMail(payload: SendMailPayload) {
    assertMailerConfigured();
    const from = process.env.EMAIL_FROM;
    const tx = getTransporter();
    if (!from || !tx) {
        console.log(`[EMAIL MOCK] ${payload.subject} -> ${Array.isArray(payload.to) ? payload.to.join(", ") : payload.to}\n${payload.text}`);
        return;
    }

    await tx.sendMail({
        from,
        to: payload.to,
        subject: payload.subject,
        text: payload.text,
        ...(payload.html ? { html: payload.html } : {}),
    });
}
