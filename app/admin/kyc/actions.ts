"use server";

import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import { revalidatePath } from "next/cache";
import { isAdminFromCookies } from "@/lib/auth";
import { notifyEvent } from "@/lib/notifications/service";

export async function reviewKyc(
    userId: string,
    action: "approved" | "rejected",
    reason?: string
) {
    if (!(await isAdminFromCookies())) return;
    await dbConnect();

    const user = await User.findByIdAndUpdate(
        userId,
        { onboardingStatus: action },
        { new: true }
    );

    if (!user) return;

    if (action === "approved") {
        notifyEvent({
            type: "user_kyc_approved",
            user: {
                id: String(user._id),
                name: String(user.name),
                email: String(user.email),
            },
        });
    } else {
        notifyEvent({
            type: "user_kyc_denied",
            user: {
                id: String(user._id),
                name: String(user.name),
                email: String(user.email),
            },
            reason: reason || undefined,
        });
    }

    revalidatePath("/admin/kyc");
}
