import { redirect } from "next/navigation";
import { isAdminFromCookies } from "@/lib/auth";

export default async function OnboardingLayout({ children }: { children: React.ReactNode }) {
    if (await isAdminFromCookies()) {
        redirect("/admin");
    }
    return children;
}

