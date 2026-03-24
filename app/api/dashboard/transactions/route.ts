import { NextResponse, NextRequest } from "next/server";
import { decode } from "next-auth/jwt";
import { cookies } from "next/headers";
import dbConnect from "@/lib/mongodb";
import Transaction from "@/models/Transaction";

export async function GET(req: NextRequest) {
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

        await dbConnect();

        const transactions = await Transaction.find({ userId: decoded.id as string }).sort({ date: -1 });

        return NextResponse.json(transactions);
    } catch (error: unknown) {
        console.error("Dashboard transactions API error:", error);
        return NextResponse.json(
            { message: "Internal server error" },
            { status: 500 }
        );
    }
}
