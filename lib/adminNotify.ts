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
        console.log(`[ADMIN NOTIFY MOCK] ${payload.subject}\n${payload.text}`);
        return;
    }

    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.EMAIL_FROM;

    if (!apiKey || !from) {
        console.log(`[ADMIN NOTIFY MOCK] ${payload.subject} -> ${to.join(", ")}\n${payload.text}`);
        return;
    }

    await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            from,
            to,
            subject: payload.subject,
            text: payload.text,
        }),
    });
}

