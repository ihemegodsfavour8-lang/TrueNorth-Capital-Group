import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import { sendMail } from "@/lib/mailer";
import { accountChangePasswordOtpTemplate } from "@/lib/notifications/templates/otp";

const OTP_EXPIRY_MINUTES = 10;
const OTP_RESEND_COOLDOWN_SECONDS = Number(process.env.OTP_RESEND_COOLDOWN_SECONDS || 30);

export async function POST(req: Request) {
    try {
        const body = await req.json().catch(() => null);
        const email = String(body?.email || "").toLowerCase().trim();

        if (!email) {
            return NextResponse.json({ message: "Email is required." }, { status: 400 });
        }

        await dbConnect();

        const user = await User.findOne({ email }).select("+passwordResetOtp.hash");

        if (!user) {
            return NextResponse.json(
                {
                    message: "If an account exists for that email, a reset code has been sent.",
                    cooldownSeconds: OTP_RESEND_COOLDOWN_SECONDS,
                },
                { status: 200 }
            );
        }

        const lastSentAt = user?.passwordResetOtp?.lastSentAt
            ? new Date(user.passwordResetOtp.lastSentAt).getTime()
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
                    "passwordResetOtp.hash": hash,
                    "passwordResetOtp.expiresAt": expiresAt,
                    "passwordResetOtp.verifiedAt": null,
                    "passwordResetOtp.lastSentAt": new Date(),
                },
            }
        );

        const otpEmail = accountChangePasswordOtpTemplate({
            name: user.name,
            code,
        });

        await sendMail({
            to: user.email,
            subject: otpEmail.subject,
            text: otpEmail.text,
            html: otpEmail.html,
        });

        const includeDevOtp =
            process.env.NODE_ENV !== "production" || process.env.SHOW_DEV_OTP === "true";

        return NextResponse.json(
            {
                message: "If an account exists for that email, a reset code has been sent.",
                cooldownSeconds: OTP_RESEND_COOLDOWN_SECONDS,
                expiresAt: expiresAt.toISOString(),
                otp: includeDevOtp ? code : undefined,
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("Forgot password request error:", error);
        return NextResponse.json(
            { message: "Unable to send reset code. Please try again." },
            { status: 500 }
        );
    }
}