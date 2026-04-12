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
        const email = String(body?.email || "").toLowerCase().trim();

        if (!email) {
            return NextResponse.json({ message: "Email is required." }, { status: 400 });
        }

        if (!email.includes("@")) {
            return NextResponse.json({ message: "Enter a valid email address." }, { status: 400 });
        }

        await dbConnect();

        const existing = await User.findOne({
            email,
            _id: { $ne: token.id },
        }).select("_id");

        if (existing) {
            return NextResponse.json({ message: "That email is already in use." }, { status: 400 });
        }

        const user = await User.findByIdAndUpdate(
            token.id,
            { email },
            { new: true }
        ).select("email");

        if (!user) {
            return NextResponse.json({ message: "User not found." }, { status: 404 });
        }

        return NextResponse.json(
            {
                message: "Email updated successfully.",
                email: user.email,
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("Change email error:", error);
        return NextResponse.json({ message: "Failed to update email." }, { status: 500 });
    }
}