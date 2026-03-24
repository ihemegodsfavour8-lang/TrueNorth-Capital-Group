import { NextResponse } from "next/server";
import { isAdminFromCookies } from "@/lib/auth";
import { sendMail } from "@/lib/mailer";
import { notifyAdminEmail } from "@/lib/adminNotify";

export async function GET(req: Request) {
    if (!(await isAdminFromCookies())) {
        return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const url = new URL(req.url);
    const to = String(url.searchParams.get("to") || "").trim();
    const subject = "SMTP health check";
    const text = `SMTP health check passed at ${new Date().toISOString()}.`;

    if (to) {
        await sendMail({ to, subject, text });
        return NextResponse.json({ message: "Test email sent", to }, { status: 200 });
    }

    await notifyAdminEmail({ subject, text });
    return NextResponse.json({ message: "Test email sent to admin recipients" }, { status: 200 });
}

