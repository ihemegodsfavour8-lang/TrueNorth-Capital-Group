import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import { getAuthUserIdFromCookies } from "@/lib/auth";

export async function POST(req: Request) {
    const userId = await getAuthUserIdFromCookies();
    if (!userId) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    const name = String(body?.name || "").trim();

    if (!name) {
        return NextResponse.json({ message: "Name is required" }, { status: 400 });
    }

    await dbConnect();
    await User.findByIdAndUpdate(userId, { name });
    return NextResponse.json({ message: "Profile updated" }, { status: 200 });
}

