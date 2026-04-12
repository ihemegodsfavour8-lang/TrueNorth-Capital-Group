import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { decode } from "next-auth/jwt";
import { cookies } from "next/headers";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";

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
        const code = String(body?.code || "").trim();

        if (!code) {
            return NextResponse.json({ message: "Verification code is required." }, { status: 400 });
        }

        await dbConnect();

        const user = await User.findById(decoded.id).select(
            "+securityOtp.hash +securityOtp.pendingPasswordHash"
        );
        if (!user || !user.securityOtp?.hash || !user.securityOtp?.expiresAt || !user.securityOtp?.actionType) {
            return NextResponse.json({ message: "No verification request found." }, { status: 400 });
        }

        if (new Date(user.securityOtp.expiresAt).getTime() < Date.now()) {
            return NextResponse.json({ message: "Verification code expired." }, { status: 400 });
        }

        const ok = await bcrypt.compare(code, user.securityOtp.hash);
        if (!ok) {
            return NextResponse.json({ message: "Invalid verification code." }, { status: 400 });
        }

        const actionType = String(user.securityOtp.actionType);
        const updateSet: Record<string, unknown> = {
            "securityOtp.hash": null,
            "securityOtp.expiresAt": null,
            "securityOtp.lastSentAt": null,
            "securityOtp.verifiedAt": new Date(),
            "securityOtp.actionType": null,
            "securityOtp.pendingEmail": null,
            "securityOtp.pendingPasswordHash": null,
        };

        let message = "Verification successful.";

        if (actionType === "change_email") {
            if (!user.securityOtp.pendingEmail) {
                return NextResponse.json({ message: "No pending email change found." }, { status: 400 });
            }

            updateSet.email = user.securityOtp.pendingEmail;
            message = "Email updated successfully.";
        }

        if (actionType === "change_password") {
            if (!user.securityOtp.pendingPasswordHash) {
                return NextResponse.json({ message: "No pending password change found." }, { status: 400 });
            }

            updateSet.password = user.securityOtp.pendingPasswordHash;
            message = "Password updated successfully.";
        }

        if (actionType === "disable_2fa") {
            updateSet.twoFactorEnabled = false;
            message = "Two-factor authentication disabled.";
        }

        await User.updateOne(
            { _id: decoded.id },
            {
                $set: updateSet,
            }
        );

        return NextResponse.json({ message }, { status: 200 });
    } catch (error) {
        console.error("Security verify OTP error:", error);
        return NextResponse.json({ message: "Failed to verify code." }, { status: 500 });
    }
}