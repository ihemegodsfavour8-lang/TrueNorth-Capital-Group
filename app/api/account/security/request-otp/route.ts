import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { decode } from "next-auth/jwt";
import { cookies } from "next/headers";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import { sendMail } from "@/lib/mailer";
import {
    accountChangeEmailOtpTemplate,
    accountChangePasswordOtpTemplate,
    accountDisable2faOtpTemplate,
} from "@/lib/notifications/templates/otp";

const OTP_EXPIRY_MINUTES = 10;
const OTP_RESEND_COOLDOWN_SECONDS = Number(process.env.OTP_RESEND_COOLDOWN_SECONDS || 30);

function isStrongPassword(password: string) {
    return (
        password.length >= 8 &&
        /[a-z]/.test(password) &&
        /[A-Z]/.test(password) &&
        /\d/.test(password)
    );
}

export async function POST(req: Request) {
    try {
        const cookieStore = await cookies();
        const tokenValue =
            cookieStore.get("next-auth.session-token")?.value ||
            cookieStore.get("__Secure-next-auth.session-token")?.value;

        if (!tokenValue) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        const secret = process.env.NEXTAUTH_SECRET || "fallback-secret-for-development-use-only";
        const decoded = await decode({ token: tokenValue, secret });

        if (!decoded?.id) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json().catch(() => null);
        const actionType = String(body?.actionType || "");
        const newEmail = String(body?.newEmail || "").toLowerCase().trim();
        const currentPassword = String(body?.currentPassword || "");
        const newPassword = String(body?.newPassword || "");
        const confirmPassword = String(body?.confirmPassword || "");

        if (!["change_email", "change_password", "disable_2fa"].includes(actionType)) {
            return NextResponse.json({ message: "Invalid action type." }, { status: 400 });
        }

        await dbConnect();

        const user = await User.findById(decoded.id).select(
            "+password email name twoFactorEnabled securityOtp"
        );

        if (!user) {
            return NextResponse.json({ message: "User not found." }, { status: 404 });
        }

        const lastSentAt = user?.securityOtp?.lastSentAt
            ? new Date(user.securityOtp.lastSentAt).getTime()
            : null;

        if (lastSentAt) {
            const elapsedSeconds = Math.floor((Date.now() - lastSentAt) / 1000);
            if (elapsedSeconds < OTP_RESEND_COOLDOWN_SECONDS) {
                return NextResponse.json(
                    {
                        message: `Please wait ${OTP_RESEND_COOLDOWN_SECONDS - elapsedSeconds} seconds before requesting another code.`,
                    },
                    { status: 429 }
                );
            }
        }

        let targetEmail = String(user.email || "").trim();

        const updatePayload: Record<string, unknown> = {
            "securityOtp.verifiedAt": null,
            "securityOtp.lastSentAt": new Date(),
            "securityOtp.actionType": actionType,
            "securityOtp.pendingEmail": null,
            "securityOtp.pendingPasswordHash": null,
        };

        if (actionType === "change_email") {
            if (!newEmail || !newEmail.includes("@")) {
                return NextResponse.json(
                    { message: "Enter a valid new email address." },
                    { status: 400 }
                );
            }

            const existing = await User.findOne({
                email: newEmail,
                _id: { $ne: decoded.id },
            }).select("_id");

            if (existing) {
                return NextResponse.json(
                    { message: "That email is already in use." },
                    { status: 400 }
                );
            }

            targetEmail = newEmail;
            updatePayload["securityOtp.pendingEmail"] = newEmail;
        }

        if (actionType === "change_password") {
            if (!currentPassword || !newPassword || !confirmPassword) {
                return NextResponse.json(
                    { message: "All password fields are required." },
                    { status: 400 }
                );
            }

            const ok = await bcrypt.compare(currentPassword, user.password);
            if (!ok) {
                return NextResponse.json(
                    { message: "Current password is incorrect." },
                    { status: 400 }
                );
            }

            if (newPassword !== confirmPassword) {
                return NextResponse.json(
                    { message: "New passwords do not match." },
                    { status: 400 }
                );
            }

            if (!isStrongPassword(newPassword)) {
                return NextResponse.json(
                    {
                        message:
                            "New password must be at least 8 characters and include uppercase, lowercase, and a number.",
                    },
                    { status: 400 }
                );
            }

            const sameAsOld = await bcrypt.compare(newPassword, user.password);
            if (sameAsOld) {
                return NextResponse.json(
                    { message: "New password must be different from your current password." },
                    { status: 400 }
                );
            }

            updatePayload["securityOtp.pendingPasswordHash"] = await bcrypt.hash(newPassword, 12);
        }

        if (actionType === "disable_2fa" && !user.twoFactorEnabled) {
            return NextResponse.json(
                { message: "Two-factor authentication is already disabled." },
                { status: 400 }
            );
        }

        const code = Math.floor(100000 + Math.random() * 900000).toString();
        const hash = await bcrypt.hash(code, 12);
        const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

        updatePayload["securityOtp.hash"] = hash;
        updatePayload["securityOtp.expiresAt"] = expiresAt;

        await User.updateOne(
            { _id: decoded.id },
            {
                $set: updatePayload,
            }
        );

        let otpEmail;

        if (actionType === "change_email") {
            otpEmail = accountChangeEmailOtpTemplate({
                name: user.name,
                code,
            });
        } else if (actionType === "change_password") {
            otpEmail = accountChangePasswordOtpTemplate({
                name: user.name,
                code,
            });
        } else {
            otpEmail = accountDisable2faOtpTemplate({
                name: user.name,
                code,
            });
        }
        console.log("OTP email debug:", {
            actionType,
            to: targetEmail,
            subject: otpEmail.subject,
        });

        await sendMail({
            to: targetEmail,
            subject: otpEmail.subject,
            text: otpEmail.text,
            html: otpEmail.html,
        });

        return NextResponse.json(
            {
                message:
                    actionType === "change_email"
                        ? "Verification code sent to your new email address."
                        : "Verification code sent to your email address.",
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("Security request OTP error:", error);
        return NextResponse.json({ message: "Failed to send verification code." }, { status: 500 });
    }
}