import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import { sendMail } from "@/lib/mailer";
import { userOtpEmail } from "@/lib/notifications/userTemplates";

const OTP_EXPIRY_MINUTES = 10;
const OTP_RESEND_COOLDOWN_SECONDS = Number(process.env.OTP_RESEND_COOLDOWN_SECONDS || 30);

export async function POST(req: Request) {
    const body = await req.json().catch(() => null);
    const email = String(body?.email || "").toLowerCase().trim();
    const password = String(body?.password || "");

    if (!email || !password) {
        return NextResponse.json({ message: "Missing credentials" }, { status: 400 });
    }

    if (!email.includes("@")) {
        return NextResponse.json(
            { message: "Please enter the email address used for your account." },
            { status: 400 }
        );
    }

    await dbConnect();
    const user = await User.findOne({ email }).select("+password suspendedAt email name loginOtp");
    if (!user) {
        return NextResponse.json(
            { message: "No account was found for that email. Please create an account first." },
            { status: 400 }
        );
    }
//otp fixxgit
    if (user.suspendedAt) {
        return NextResponse.json({ message: "Account suspended" }, { status: 403 });
    }

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
        return NextResponse.json({ message: "Invalid email or password" }, { status: 400 });
    }

    const lastSentAt = user?.loginOtp?.lastSentAt
        ? new Date(user.loginOtp.lastSentAt).getTime()
        : null;
    if (lastSentAt) {
        const elapsedSeconds = Math.floor((Date.now() - lastSentAt) / 1000);
        if (elapsedSeconds < OTP_RESEND_COOLDOWN_SECONDS) {
            const retryAfterSeconds = OTP_RESEND_COOLDOWN_SECONDS - elapsedSeconds;
            return NextResponse.json(
                {
                    message: `Please wait ${retryAfterSeconds} seconds before requesting another code.`,
                    retryAfterSeconds,
                },
                { status: 429 }
            );
        }
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const hash = await bcrypt.hash(code, 12);
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
    await User.updateOne(
        { _id: user._id },
        {
            $set: {
                "loginOtp.hash": hash,
                "loginOtp.expiresAt": expiresAt,
                "loginOtp.verifiedAt": null,
                "loginOtp.lastSentAt": new Date(),
            },
        }
    );

    try {
        const otpEmail = userOtpEmail({
            type: "user_otp",
            user: { email: user.email, name: user.name },
            code,
        });
        const recipient = String(user.email || "").trim();

        if (!recipient) {
            console.error("Missing recipient email for user:", user);
            return NextResponse.json(
                { message: "User email missing." },
                { status: 500 }
            );
        }
        console.log("LOGIN OTP email debug:", {
            to: recipient,
            subject: otpEmail.subject,
            code,
        });

        await sendMail({
            to: recipient,
            subject: otpEmail.subject,
            text: otpEmail.text,
            html: otpEmail.html,
        });
    } catch (error) {
        console.error("OTP email send error:", error);
        return NextResponse.json(
            { message: "Unable to send verification code email. Please try again." },
            { status: 500 }
        );
    }

    const includeDevOtp = process.env.SHOW_DEV_OTP === "true";

    return NextResponse.json(
        {
            message: "Verification code sent successfully.",
            cooldownSeconds: OTP_RESEND_COOLDOWN_SECONDS,
            expiresAt: expiresAt.toISOString(),
            otp: includeDevOtp ? code : undefined,
        },
        { status: 200 }
    );
}
