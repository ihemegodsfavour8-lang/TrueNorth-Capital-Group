import { NextResponse } from "next/server";
import { decode } from "next-auth/jwt";
import { cookies } from "next/headers";
import dbConnect from "@/lib/mongodb";
import Deposit from "@/models/Deposit";

export async function GET() {
    try {
        const cookieStore = await cookies();
        const tokenValue =
            cookieStore.get("next-auth.session-token")?.value ||
            cookieStore.get("__Secure-next-auth.session-token")?.value;

        if (!tokenValue) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        const secret =
            process.env.NEXTAUTH_SECRET || "fallback-secret-for-development-use-only";
        const decoded = await decode({ token: tokenValue, secret });

        if (!decoded?.id) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        await dbConnect();

        const deposits = await Deposit.find({ userId: decoded.id })
            .sort({ createdAt: -1 })
            .lean();

        return NextResponse.json(Array.isArray(deposits) ? deposits : [], { status: 200 });
    } catch (error) {
        console.error("Deposit history error:", error);
        return NextResponse.json(
            { message: "Failed to load deposit history." },
            { status: 500 }
        );
    }
}