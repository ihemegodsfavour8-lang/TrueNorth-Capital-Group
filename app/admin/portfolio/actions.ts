"use server";

import { revalidatePath } from "next/cache";
import dbConnect from "@/lib/mongodb";
import { isAdminFromCookies } from "@/lib/auth";
import Portfolio from "@/models/Portfolio";

export async function setManagerMeta(params: { userId: string; cioName: string; cioTitle: string; month: string }) {
    if (!(await isAdminFromCookies())) return;
    await dbConnect();

    await Portfolio.findOneAndUpdate(
        { userId: params.userId },
        {
            userId: params.userId,
            $set: {
                "managerUpdate.cioName": params.cioName,
                "managerUpdate.cioTitle": params.cioTitle,
                "managerUpdate.month": params.month,
                lastUpdated: new Date(),
            },
        },
        { upsert: true }
    );

    revalidatePath("/dashboard");
    revalidatePath("/admin/portfolio");
}

export async function addManagerUpdate(params: { userId: string; title: string; content: string }) {
    if (!(await isAdminFromCookies())) return;
    await dbConnect();

    const title = params.title.trim();
    const content = params.content.trim();
    if (!title || !content) return;

    await Portfolio.findOneAndUpdate(
        { userId: params.userId },
        {
            userId: params.userId,
            $push: { "managerUpdate.updates": { $each: [{ title, content }], $position: 0 } },
            $set: { lastUpdated: new Date() },
        },
        { upsert: true }
    );

    revalidatePath("/dashboard");
    revalidatePath("/admin/portfolio");
}

export async function setAllocations(params: { userId: string; allocationsJson: string }) {
    if (!(await isAdminFromCookies())) return;
    await dbConnect();

    let allocations: unknown;
    try {
        allocations = JSON.parse(params.allocationsJson);
    } catch {
        return;
    }

    if (!Array.isArray(allocations)) return;

    const normalized = allocations
        .map((a) => ({
            category: String(a?.category || ""),
            percentage: Number(a?.percentage || 0),
            value: Number(a?.value || 0),
            color: String(a?.color || "#C6A75E"),
        }))
        .filter((a) => a.category);

    await Portfolio.findOneAndUpdate(
        { userId: params.userId },
        { userId: params.userId, $set: { allocations: normalized, lastUpdated: new Date() } },
        { upsert: true }
    );

    revalidatePath("/dashboard");
    revalidatePath("/admin/portfolio");
}

