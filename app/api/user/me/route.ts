import { NextResponse, NextRequest } from "next/server";
import { decode } from "next-auth/jwt";
import { cookies } from "next/headers";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";

export async function GET(req: NextRequest) {
    try {
        const cookieStore = await cookies();
        const tokenValue = 
            cookieStore.get("next-auth.session-token")?.value || 
            cookieStore.get("__Secure-next-auth.session-token")?.value;

        if (!tokenValue) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        const secret = process.env.NEXTAUTH_SECRET || "fallback-secret-for-development-use-only";
        const decoded = await decode({ token: tokenValue, secret });

        if (!decoded || !decoded.id) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        await dbConnect();
        
        const user = await User.findById(decoded.id).select("-password").lean();
        
        if (!user) {
            return NextResponse.json({ message: "User not found" }, { status: 404 });
        }

        return NextResponse.json(user);
    } catch (error: unknown) {
        console.error("User API error:", error);
        return NextResponse.json(
            { message: "Internal server error" },
            { status: 500 }
        );
    }
}
