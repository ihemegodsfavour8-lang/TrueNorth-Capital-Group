import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import FundRequest from "@/models/FundRequest";
import { getAuthUserIdFromCookies } from "@/lib/auth";
import crypto from "crypto";
import User from "@/models/User";
import { notifyEvent } from "@/lib/notifications/service";

export async function GET() {
    const userId = await getAuthUserIdFromCookies();
    if (!userId) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const requests = await FundRequest.find({ userId }).sort({ createdAt: -1 }).lean();
    return NextResponse.json(requests);
}

export async function POST(req: Request) {
    const userId = await getAuthUserIdFromCookies();
    if (!userId) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    const action = body?.action;
    const amountUsd = Number(body?.amountUsd);

    if (!["add", "withdraw", "reinvest"].includes(action)) {
        return NextResponse.json({ message: "Invalid action" }, { status: 400 });
    }
    if (!Number.isFinite(amountUsd) || amountUsd <= 0) {
        return NextResponse.json({ message: "Invalid amount" }, { status: 400 });
    }

    await dbConnect();
    const referenceId = `FR-${crypto.randomUUID()}`;
    const created = await FundRequest.create({
        userId,
        action,
        amountUsd,
        referenceId,
        status: "pending",
    });

    if (action === "withdraw") {
        const u = (await User.findById(userId).select("email name").lean()) as unknown as
            | { email?: string; name?: string }
            | null;

        const userRef = {
            id: String(userId),
            name: String(u?.name || "—"),
            email: String(u?.email || ""),
        };

        // Notify admin of the new withdrawal request
        notifyEvent({
            type: "admin_withdrawal_submitted",
            user: userRef,
            amountUsd,
            referenceId,
            timestamp: new Date(),
        });

        // Notify user that their request was received
        if (u?.email) {
            notifyEvent({
                type: "user_withdrawal_submitted",
                user: userRef,
                amountUsd,
                referenceId,
            });
        }
    }

    return NextResponse.json(created, { status: 201 });
}
