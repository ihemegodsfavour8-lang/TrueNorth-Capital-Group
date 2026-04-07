import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";

export async function POST(req: NextRequest) {
    const token = await getToken({ req });
    if (!token || token.role !== "admin") {
        return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const body = await req.json().catch(() => ({})) as {
        userId?: unknown;
        growth?: unknown;
        initialCapital?: unknown;
    };

    const userId = String(body.userId ?? "");
    const growth = body.growth !== undefined ? Number(body.growth) : undefined;
    const initialCapital = body.initialCapital !== undefined ? Number(body.initialCapital) : undefined;

    if (!userId) {
        return NextResponse.json({ message: "userId is required" }, { status: 400 });
    }
    if (growth !== undefined && (!Number.isFinite(growth) || growth < -1 || growth > 100)) {
        return NextResponse.json(
            { message: "growth must be a finite number between -1 and 100" },
            { status: 400 }
        );
    }
    if (initialCapital !== undefined && (!Number.isFinite(initialCapital) || initialCapital < 0)) {
        return NextResponse.json(
            { message: "initialCapital must be a non-negative number" },
            { status: 400 }
        );
    }

    await dbConnect();
    const $set: Record<string, number> = {};
    if (growth !== undefined) $set.accountGrowth = growth;
    if (initialCapital !== undefined) $set.initialCapital = initialCapital;

    if (Object.keys($set).length === 0) {
        return NextResponse.json({ message: "No fields to update" }, { status: 400 });
    }

    const user = await User.findByIdAndUpdate(
        userId,
        { $set },
        { new: true }
    ).select("name email accountGrowth initialCapital");

    if (!user) {
        return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    return NextResponse.json({
        userId: String(user._id),
        name: user.name,
        email: user.email,
        accountGrowth: user.accountGrowth,
        initialCapital: user.initialCapital,
    });
}
