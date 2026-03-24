import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Deposit from "@/models/Deposit";
import { getAuthUserIdFromCookies } from "@/lib/auth";
import crypto from "crypto";
import User from "@/models/User";
import { notifyAdminEmail } from "@/lib/adminNotify";

export async function POST(req: Request) {
    const userId = await getAuthUserIdFromCookies();
    if (!userId) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    const amountUsd = Number(body?.amountUsd);
    const note = String(body?.note || "").trim();

    if (!Number.isFinite(amountUsd) || amountUsd <= 0) {
        return NextResponse.json({ message: "Enter a valid amount" }, { status: 400 });
    }

    const referenceId = `ETR-${crypto.randomUUID()}`;

    await dbConnect();
    const deposit = await Deposit.create({
        userId,
        paymentMethod: "etransfer",
        asset: "USD",
        network: "E-TRANSFER",
        amount: amountUsd,
        referenceId,
        note: note || undefined,
        status: "pending_admin",
        timestamp: new Date(),
    });

    const u = (await User.findById(userId).select("email name").lean()) as unknown as
        | { email?: string; name?: string }
        | null;
    notifyAdminEmail({
        subject: "New e-transfer deposit request",
        text: `A user submitted an e-transfer deposit request.\n\nName: ${String(u?.name || "—")}\nEmail: ${String(u?.email || "—")}\nUser ID: ${String(userId)}\nAmount (USD): ${String(amountUsd.toFixed(2))}\nReference: ${referenceId}\n${note ? `Note: ${note}\n` : ""}\nAdmin: /admin/deposits\n`,
    }).catch(() => null);

    return NextResponse.json(
        { message: "E-transfer request submitted for admin approval.", depositId: String(deposit._id), referenceId },
        { status: 201 }
    );
}
