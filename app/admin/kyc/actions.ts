"use server";

import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import { revalidatePath } from "next/cache";
import { isAdminFromCookies } from "@/lib/auth";

async function sendVerificationEmail(params: { to: string; name?: string | null }) {
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.EMAIL_FROM;

    if (!apiKey || !from) {
        console.log(`[EMAIL MOCK] Verified account email to ${params.to}`);
        return;
    }

    const greeting = params.name ? `Hi ${params.name},` : "Hi,";
    const subject = "Your account has been verified";
    const text = `${greeting}\n\nYour account has been verified. You can now fund your account and start investing.\n`;

    await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            from,
            to: params.to,
            subject,
            text,
        }),
    });
}

export async function reviewKyc(userId: string, action: "approved" | "rejected") {
    if (!(await isAdminFromCookies())) return;
    await dbConnect();
    
    const user = await User.findByIdAndUpdate(userId, { onboardingStatus: action }, { new: true });
    
    if (user && action === "approved") {
        await sendVerificationEmail({ to: user.email, name: user.name });
    } else if (user && action === "rejected") {
        console.log(`[EMAIL MOCK] Sending rejection email to ${user.email}`);
    }

    revalidatePath("/admin/kyc");
}
