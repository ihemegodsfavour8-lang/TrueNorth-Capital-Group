import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";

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
        const body = await req.json().catch(() => null);
        const email = String(body?.email || "").toLowerCase().trim();
        const code = String(body?.code || "").trim();
        const newPassword = String(body?.newPassword || "");
        const confirmPassword = String(body?.confirmPassword || "");

        if (!email || !code || !newPassword || !confirmPassword) {
            return NextResponse.json({ message: "All fields are required." }, { status: 400 });
        }

        if (newPassword !== confirmPassword) {
            return NextResponse.json({ message: "New passwords do not match." }, { status: 400 });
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

        await dbConnect();

        const user = await User.findOne({ email }).select("+password +passwordResetOtp.hash");
        if (!user || !user.passwordResetOtp?.hash || !user.passwordResetOtp?.expiresAt) {
            return NextResponse.json({ message: "Reset code not found." }, { status: 400 });
        }

        if (user.passwordResetOtp.expiresAt.getTime() < Date.now()) {
            return NextResponse.json({ message: "Reset code expired." }, { status: 400 });
        }

        const ok = await bcrypt.compare(code, user.passwordResetOtp.hash);
        if (!ok) {
            return NextResponse.json({ message: "Invalid reset code." }, { status: 400 });
        }

        const sameAsOld = await bcrypt.compare(newPassword, user.password);
        if (sameAsOld) {
            return NextResponse.json(
                { message: "New password must be different from your current password." },
                { status: 400 }
            );
        }

        const hashedPassword = await bcrypt.hash(newPassword, 12);

        await User.updateOne(
            { _id: user._id },
            {
                $set: {
                    password: hashedPassword,
                    "passwordResetOtp.verifiedAt": new Date(),
                },
                $unset: {
                    "passwordResetOtp.hash": 1,
                    "passwordResetOtp.expiresAt": 1,
                    "passwordResetOtp.lastSentAt": 1,
                },
            }
        );

        return NextResponse.json(
            { message: "Password reset successfully. You can now sign in." },
            { status: 200 }
        );
    } catch (error) {
        console.error("Forgot password reset error:", error);
        return NextResponse.json(
            { message: "Failed to reset password." },
            { status: 500 }
        );
    }
}