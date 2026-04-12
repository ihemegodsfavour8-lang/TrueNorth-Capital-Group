import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { buildPortfolioSnapshot } from "@/lib/portfolio/buildSnapshot";

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ userId: string }> }
) {
    const token = await getToken({ req });

    if (!token) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const requesterId = String(token.id ?? token.sub ?? "");
    const { userId: targetUserId } = await params;

    if (requesterId !== targetUserId && token.role !== "admin") {
        return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    try {
        const { user, snapshot } = await buildPortfolioSnapshot(targetUserId);

        return NextResponse.json({
            ...snapshot,
            user: {
                id: String(user._id),
                name: user.name || "",
                email: user.email || "",
            },
        });
    } catch (error) {
        return NextResponse.json(
            { message: error instanceof Error ? error.message : "Failed to build portfolio snapshot" },
            { status: 500 }
        );
    }
}