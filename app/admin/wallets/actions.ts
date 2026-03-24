"use server";

import dbConnect from "@/lib/mongodb";
import CompanyWallet from "@/models/CompanyWallet";
import { revalidatePath } from "next/cache";
import { isAdminFromCookies } from "@/lib/auth";

export async function addWallet(formData: FormData) {
    if (!(await isAdminFromCookies())) return;
    await dbConnect();
    const asset = formData.get("asset") as string;
    const network = formData.get("network") as string;
    const address = formData.get("address") as string;
    
    if (!asset || !network || !address) return;

    await CompanyWallet.create({ asset, network, address });
    revalidatePath("/admin/wallets");
}

export async function deleteWallet(id: string) {
    if (!(await isAdminFromCookies())) return;
    await dbConnect();
    await CompanyWallet.findByIdAndDelete(id);
    revalidatePath("/admin/wallets");
}

export async function toggleWalletStatus(id: string, newStatus: boolean) {
    if (!(await isAdminFromCookies())) return;
    await dbConnect();
    await CompanyWallet.findByIdAndUpdate(id, { isActive: newStatus });
    revalidatePath("/admin/wallets");
}
