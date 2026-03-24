"use server";

import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import { revalidatePath } from "next/cache";
import { isAdminFromCookies } from "@/lib/auth";
import { sendMail } from "@/lib/mailer";

async function sendVerificationEmail(params: { to: string; name?: string | null }) {
    const greeting = params.name ? `Hi ${params.name},` : "Hi,";
    const subject = "Your account has been verified";
    const text = `${greeting}\n\nYour account has been verified. You can now fund your account and start investing.\n`;

    await sendMail({
        to: params.to,
        subject,
        text,
    });
}

async function sendRejectionEmail(params: { to: string; name?: string | null }) {
    const greeting = params.name ? `Hi ${params.name},` : "Hi,";
    const subject = "Your KYC review requires updates";
    const text = `${greeting}\n\nYour KYC submission was reviewed and requires updates before approval. Please log in and resubmit your information.\n`;

    await sendMail({
        to: params.to,
        subject,
        text,
    });
}

export async function reviewKyc(userId: string, action: "approved" | "rejected") {
    if (!(await isAdminFromCookies())) return;
    await dbConnect();
    
    const user = await User.findByIdAndUpdate(userId, { onboardingStatus: action }, { new: true });
    
    if (user && action === "approved") {
        await sendVerificationEmail({ to: user.email, name: user.name });
    } else if (user && action === "rejected") {
        await sendRejectionEmail({ to: user.email, name: user.name });
    }

    revalidatePath("/admin/kyc");
}
