import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Portfolio from "@/models/Portfolio";
import Transaction from "@/models/Transaction";
import { getAuthUserIdFromCookies } from "@/lib/auth";

export async function GET() {
    const userId = await getAuthUserIdFromCookies();
    if (!userId) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();

    const [portfolio, txns] = await Promise.all([
        Portfolio.findOne({ userId }).select("managerUpdate").lean(),
        Transaction.find({ userId }).sort({ date: -1 }).limit(5).lean(),
    ]);

    const portfolioDoc = portfolio as unknown as {
        managerUpdate?: { updates?: Array<{ title?: string; content?: string }> };
    } | null;

    const managerUpdates = Array.isArray(portfolioDoc?.managerUpdate?.updates)
        ? portfolioDoc.managerUpdate?.updates || []
        : [];

    const txnDocs = txns as unknown as Array<{
        _id: unknown;
        refId?: string;
        type?: string;
        asset?: string;
        amount?: number;
        isPositive?: boolean;
        date?: Date;
    }>;

    const items = [
        ...managerUpdates.slice(0, 5).map((u, idx) => ({
            id: `mu-${idx}`,
            kind: "manager_update",
            title: String(u?.title || "Manager Update"),
            body: String(u?.content || ""),
            date: null as string | null,
        })),
        ...txnDocs.map((t) => ({
            id: String(t.refId || t._id),
            kind: "transaction",
            title: String(t.type || "Transaction"),
            body: `${t.isPositive ? "+" : "-"}$${Number(t.amount || 0).toFixed(2)} • ${String(t.asset || "")}`,
            date: t.date ? new Date(t.date).toISOString() : null,
        })),
    ].slice(0, 8);

    return NextResponse.json({ items }, { status: 200 });
}
