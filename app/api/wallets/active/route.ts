import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import CompanyWallet from "@/models/CompanyWallet";
import { getAuthUserIdFromCookies } from "@/lib/auth";

export async function GET() {
    const userId = await getAuthUserIdFromCookies();
    if (!userId) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const wallets = (await CompanyWallet.find({ isActive: true }).lean()) as unknown as Array<{
        _id: unknown;
        asset: string;
        network: string;
        address: string;
    }>;
    const serialized = wallets.map((w) => ({
        _id: String(w._id),
        asset: w.asset,
        network: w.network,
        address: w.address,
    }));
    return NextResponse.json(serialized, { status: 200 });
}
