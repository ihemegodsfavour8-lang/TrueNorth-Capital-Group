import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import FundingSettings from "@/models/FundingSettings";
import { getAuthUserIdFromCookies } from "@/lib/auth";

export async function GET() {
    const userId = await getAuthUserIdFromCookies();
    if (!userId) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const settings = await FundingSettings.findOne({ key: "default" }).lean();
    return NextResponse.json(
        {
            eTransferEmail: settings?.eTransferEmail || "",
            eTransferQuestion: settings?.eTransferQuestion || "",
            eTransferAnswer: settings?.eTransferAnswer || "",
        },
        { status: 200 }
    );
}

