import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Holding from "@/models/Holding";
import { getAuthUserIdFromCookies } from "@/lib/auth";

export async function GET() {
    const userId = await getAuthUserIdFromCookies();
    if (!userId) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const holdings = await Holding.find({ userId }).sort({ createdAt: -1 }).lean();
    return NextResponse.json(holdings);
}

