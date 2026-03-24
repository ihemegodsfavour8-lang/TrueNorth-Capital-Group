import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";

async function sendOtpEmail(params: { to: string; code: string; name?: string | null }) {
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.EMAIL_FROM;

    if (!apiKey || !from) {
        console.log(`[EMAIL MOCK] Login OTP to ${params.to}: ${params.code}`);
        return;
    }

    const greeting = params.name ? `Hi ${params.name},` : "Hi,";
    const subject = "Your login verification code";
    const text = `${greeting}\n\nYour verification code is: ${params.code}\n\nThis code expires in 10 minutes.\n`;

    await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            from,
            to: params.to,
            subject,
            text,
        }),
    });
}

export async function POST(req: Request) {
    const body = await req.json().catch(() => null);
    const email = String(body?.email || "").toLowerCase().trim();
    const password = String(body?.password || "");

    if (!email || !password) {
        return NextResponse.json({ message: "Missing credentials" }, { status: 400 });
    }

    await dbConnect();
    const user = await User.findOne({ email }).select("+password");
    if (!user) {
        return NextResponse.json({ message: "Invalid credentials" }, { status: 400 });
    }

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
        return NextResponse.json({ message: "Invalid credentials" }, { status: 400 });
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const hash = await bcrypt.hash(code, 12);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
    await User.updateOne(
        { _id: user._id },
        {
            $set: {
                "loginOtp.hash": hash,
                "loginOtp.expiresAt": expiresAt,
                "loginOtp.verifiedAt": null,
            },
        }
    );

    await sendOtpEmail({ to: user.email, code, name: user.name });

    const includeDevOtp = process.env.NODE_ENV !== "production" || process.env.SHOW_DEV_OTP === "true";

    return NextResponse.json(
        { message: "OTP sent", otp: includeDevOtp ? code : undefined },
        { status: 200 }
    );
}
