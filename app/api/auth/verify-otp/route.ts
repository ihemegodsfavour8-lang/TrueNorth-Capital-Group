import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";

export async function POST(req: Request) {
    const body = await req.json().catch(() => null);
    const email = String(body?.email || "").toLowerCase().trim();
    const code = String(body?.code || "").trim();

    if (!email || !code) {
        return NextResponse.json({ message: "Missing fields" }, { status: 400 });
    }

    await dbConnect();
    const user = await User.findOne({ email }).select("+loginOtp.hash loginOtp.expiresAt");
    if (!user || !user.loginOtp?.hash || !user.loginOtp?.expiresAt) {
        return NextResponse.json({ message: "OTP not requested" }, { status: 400 });
    }

    if (user.loginOtp.expiresAt.getTime() < Date.now()) {
        return NextResponse.json({ message: "OTP expired" }, { status: 400 });
    }

    const ok = await bcrypt.compare(code, user.loginOtp.hash);
    if (!ok) {
        return NextResponse.json({ message: "Invalid OTP" }, { status: 400 });
    }

    await User.updateOne(
        { _id: user._id },
        { $set: { "loginOtp.verifiedAt": new Date() } }
    );

    return NextResponse.json({ message: "OTP verified" }, { status: 200 });
}
