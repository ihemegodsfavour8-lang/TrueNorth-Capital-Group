import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { decode } from "next-auth/jwt";
import { cookies } from "next/headers";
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
        const cookieStore = await cookies();
        const tokenValue =
            cookieStore.get("next-auth.session-token")?.value ||
            cookieStore.get("__Secure-next-auth.session-token")?.value;

        if (!tokenValue) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        const secret = process.env.NEXTAUTH_SECRET || "fallback-secret-for-development-use-only";
        const decoded = await decode({
            token: tokenValue,
            secret,
        });

        if (!decoded || !decoded.id) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json().catch(() => null);
        const currentPassword = String(body?.currentPassword || "");
        const newPassword = String(body?.newPassword || "");
        const confirmPassword = String(body?.confirmPassword || "");

        if (!currentPassword || !newPassword || !confirmPassword) {
            return NextResponse.json({ message: "All password fields are required." }, { status: 400 });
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

        const user = await User.findById(decoded.id).select("+password");
        if (!user) {
            return NextResponse.json({ message: "User not found." }, { status: 404 });
        }

        const ok = await bcrypt.compare(currentPassword, user.password);
        if (!ok) {
            return NextResponse.json({ message: "Current password is incorrect." }, { status: 400 });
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
            { _id: decoded.id },
            {
                $set: {
                    password: hashedPassword,
                },
            }
        );

        return NextResponse.json({ message: "Password updated successfully." }, { status: 200 });
    } catch (error) {
        console.error("Change password error:", error);
        return NextResponse.json({ message: "Failed to update password." }, { status: 500 });
    }
}