import { sendMail } from "@/lib/mailer";

type AdminEmailPayload = {
    subject: string;
    text: string;
};

function getAdminRecipients() {
    const raw = process.env.ADMIN_EMAILS || process.env.ADMIN_EMAIL || "";
    return raw
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
}

export async function notifyAdminEmail(payload: AdminEmailPayload) {
    const to = getAdminRecipients();
    if (to.length === 0) {
        if (process.env.NODE_ENV === "production") {
            throw new Error("ADMIN_EMAIL or ADMIN_EMAILS must be configured in production.");
        }
        console.log(`[ADMIN NOTIFY MOCK] ${payload.subject}\n${payload.text}`);
        return;
    }

    await sendMail({
        to,
        subject: payload.subject,
        text: payload.text,
    });
}
