import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";

export async function POST(req: Request) {
    try {
        const token = await getToken({ req: req as any });
        if (!token?.id) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json().catch(() => null);
        const enabled = Boolean(body?.enabled);

        await dbConnect();

        const user = await User.findByIdAndUpdate(
            token.id,
            {
                twoFactorEnabled: enabled,
                twoFactorMethod: "email",
            },
            { new: true }
        ).select("twoFactorEnabled twoFactorMethod");

        if (!user) {
            return NextResponse.json({ message: "User not found." }, { status: 404 });
        }

        return NextResponse.json(
            {
                message: enabled ? "Two-factor authentication enabled." : "Two-factor authentication disabled.",
                twoFactorEnabled: user.twoFactorEnabled,
                twoFactorMethod: user.twoFactorMethod,
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("2FA update error:", error);
        return NextResponse.json({ message: "Failed to update 2FA settings." }, { status: 500 });
    }
}