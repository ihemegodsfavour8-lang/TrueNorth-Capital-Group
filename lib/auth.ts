import { decode } from "next-auth/jwt";
import { cookies } from "next/headers";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";

export async function getAuthUserIdFromCookies(): Promise<string | null> {
    const cookieStore = await cookies();
    const tokenValue =
        cookieStore.get("next-auth.session-token")?.value ||
        cookieStore.get("__Secure-next-auth.session-token")?.value;

    if (!tokenValue) return null;

    const secret = process.env.NEXTAUTH_SECRET || "fallback-secret-for-development-use-only";
    const decoded = await decode({ token: tokenValue, secret });
    if (!decoded || !decoded.id) return null;

    return decoded.id as string;
}

export async function isAdminFromCookies(): Promise<boolean> {
    const userId = await getAuthUserIdFromCookies();
    if (!userId) return false;

    await dbConnect();
    const user = await User.findById(userId).select("role").lean();
    return user?.role === "admin";
}

