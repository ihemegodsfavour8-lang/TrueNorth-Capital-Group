import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import { isAdminFromCookies } from "@/lib/auth";
import KycDocument from "@/models/KycDocument";

export async function GET(req: Request) {
    if (!(await isAdminFromCookies())) {
        return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const url = new URL(req.url);
    const userId = url.searchParams.get("userId");
    const docType = url.searchParams.get("type");

    if (!userId || !docType) {
        return NextResponse.json({ message: "Missing parameters" }, { status: 400 });
    }
    if (!["frontId", "backId", "selfie", "proofOfAddress"].includes(docType)) {
        return NextResponse.json({ message: "Invalid type" }, { status: 400 });
    }

    await dbConnect();
    const doc = await KycDocument.findOne({ userId, docType }).lean();
    if (!doc) {
        return NextResponse.json({ message: "Not found" }, { status: 404 });
    }

    const buffer = Buffer.from(doc.data);
    return new NextResponse(buffer, {
        status: 200,
        headers: {
            "Content-Type": String(doc.contentType || "application/octet-stream"),
            "Cache-Control": "no-store",
        },
    });
}
