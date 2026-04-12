import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import { sendMail } from "@/lib/mailer";
import { userOtpEmail } from "@/lib/notifications/userTemplates";

const OTP_EXPIRY_MINUTES = 10;
const OTP_RESEND_COOLDOWN_SECONDS = Number(process.env.OTP_RESEND_COOLDOWN_SECONDS || 30);

export async function POST(req: Request) {
    try {
        const body = await req.json().catch(() => null);
        const email = String(body?.email || "").toLowerCase().trim();
        const password = String(body?.password || "");

        console.log("[REQUEST OTP] Incoming request", {
            email,
            hasPassword: Boolean(password),
            nodeEnv: process.env.NODE_ENV,
            showDevOtp: process.env.SHOW_DEV_OTP,
        });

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
        console.log("[REQUEST OTP] Database connected");

        const user = await User.findOne({ email }).select("+password suspendedAt email name loginOtp");
        console.log("[REQUEST OTP] User lookup complete", {
            found: Boolean(user),
            email,
        });

        if (!user) {
            return NextResponse.json(
                { message: "No account was found for that email. Please create an account first." },
                { status: 400 }
            );
        }

        if (user.suspendedAt) {
            return NextResponse.json({ message: "Account suspended" }, { status: 403 });
        }

        const ok = await bcrypt.compare(password, user.password);
        console.log("[REQUEST OTP] Password check", { ok });

        if (!ok) {
            return NextResponse.json({ message: "Invalid email or password" }, { status: 400 });
        }

        const lastSentAt = user?.loginOtp?.lastSentAt
            ? new Date(user.loginOtp.lastSentAt).getTime()
            : null;

        if (lastSentAt) {
            const elapsedSeconds = Math.floor((Date.now() - lastSentAt) / 1000);
            console.log("[REQUEST OTP] Cooldown check", {
                lastSentAt: new Date(lastSentAt).toISOString(),
                elapsedSeconds,
                cooldownSeconds: OTP_RESEND_COOLDOWN_SECONDS,
            });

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

        console.log("[REQUEST OTP] OTP generated", {
            email,
            codeLength: code.length,
            expiresAt: expiresAt.toISOString(),
        });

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

        console.log("[REQUEST OTP] OTP saved to user record", {
            userId: String(user._id),
            email,
        });

        try {
            const otpEmail = userOtpEmail({
                type: "user_otp",
                user: { email: user.email, name: user.name },
                code,
            });

            const recipient = String(user.email || "").trim();

            if (!recipient) {
                console.error("[REQUEST OTP] Missing recipient email", {
                    userId: String(user._id),
                    email,
                });

                return NextResponse.json(
                    { message: "User email missing." },
                    { status: 500 }
                );
            }

            console.log("[REQUEST OTP] About to send OTP email", {
                to: recipient,
                subject: otpEmail.subject,
                hasText: Boolean(otpEmail.text),
                hasHtml: Boolean(otpEmail.html),
                smtpHost: process.env.SMTP_HOST || null,
                smtpPort: process.env.SMTP_PORT || null,
                smtpSecure: process.env.SMTP_SECURE || null,
                smtpUserExists: Boolean(process.env.SMTP_USER),
                smtpPassExists: Boolean(process.env.SMTP_PASS),
                emailFrom: process.env.EMAIL_FROM || null,
            });

            await sendMail({
                to: recipient,
                subject: otpEmail.subject,
                text: otpEmail.text,
                html: otpEmail.html,
            });

            console.log("[REQUEST OTP] OTP email sent successfully", {
                to: recipient,
                subject: otpEmail.subject,
            });
        } catch (error) {
            const message =
                error instanceof Error ? error.message : "Unknown mail send error";

            console.error("[REQUEST OTP] OTP email send error", {
                message,
                stack: error instanceof Error ? error.stack : null,
                smtpHost: process.env.SMTP_HOST || null,
                smtpPort: process.env.SMTP_PORT || null,
                smtpSecure: process.env.SMTP_SECURE || null,
                smtpUserExists: Boolean(process.env.SMTP_USER),
                smtpPassExists: Boolean(process.env.SMTP_PASS),
                emailFrom: process.env.EMAIL_FROM || null,
            });

            return NextResponse.json(
                { message },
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
    } catch (error) {
        const message =
            error instanceof Error ? error.message : "Unexpected request OTP error";

        console.error("[REQUEST OTP] Unhandled route error", {
            message,
            stack: error instanceof Error ? error.stack : null,
        });

        return NextResponse.json(
            { message },
            { status: 500 }
        );
    }
}