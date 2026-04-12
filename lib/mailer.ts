import nodemailer from "nodemailer";

type SendMailPayload = {
    to: string | string[];
    subject: string;
    text: string;
    html?: string;
};

let transporter: nodemailer.Transporter | null = null;
let transporterVerified = false;

function requiredEnv(name: string) {
    const value = process.env[name];
    if (!value || !value.trim()) {
        throw new Error(`Missing required mailer env: ${name}`);
    }
    return value.trim();
}

function getMailerConfig() {
    const host = requiredEnv("SMTP_HOST");
    const user = requiredEnv("SMTP_USER");
    const pass = requiredEnv("SMTP_PASS");
    const from = requiredEnv("EMAIL_FROM");
    const port = Number(process.env.SMTP_PORT || 465);

    if (!Number.isFinite(port) || port <= 0) {
        throw new Error(`Invalid SMTP_PORT: ${process.env.SMTP_PORT}`);
    }

    const secure =
        process.env.SMTP_SECURE === "true" ||
        process.env.SMTP_SECURE === "1" ||
        (process.env.SMTP_SECURE == null && port === 465);

    return { host, user, pass, from, port, secure };
}

function getTransporter() {
    if (transporter) return transporter;

    const { host, user, pass, port, secure } = getMailerConfig();

    transporter = nodemailer.createTransport({
        host,
        port,
        secure,
        auth: {
            user,
            pass,
        },
        connectionTimeout: 15_000,
        greetingTimeout: 15_000,
        socketTimeout: 20_000,
    });

    return transporter;
}

async function verifyTransporterOnce() {
    if (transporterVerified) return;

    const tx = getTransporter();
    await tx.verify();
    transporterVerified = true;

    const { host, port, secure, user, from } = getMailerConfig();
    console.log("[MAILER VERIFIED]", {
        host,
        port,
        secure,
        user,
        from,
    });
}

export function assertMailerConfigured() {
    getMailerConfig();
}

export async function sendMail(payload: SendMailPayload) {
    assertMailerConfigured();

    const { from } = getMailerConfig();
    const tx = getTransporter();

    await verifyTransporterOnce();

    const info = await tx.sendMail({
        from,
        to: payload.to,
        subject: payload.subject,
        text: payload.text,
        ...(payload.html ? { html: payload.html } : {}),
    });

    console.log("[EMAIL SENT]", {
        to: payload.to,
        subject: payload.subject,
        messageId: info.messageId,
        accepted: info.accepted,
        rejected: info.rejected,
        response: info.response,
    });

    if (info.rejected?.length) {
        throw new Error(`Email rejected for: ${info.rejected.join(", ")}`);
    }

    return info;
}