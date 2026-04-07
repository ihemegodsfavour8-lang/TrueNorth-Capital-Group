import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { Icons } from "@/components/ui/icons";
import { isAdminFromCookies } from "@/lib/auth";
import { APP_NAME, APP_PLATFORM_SUBTITLE, BROWSER_TITLES } from "@/lib/branding";
import { AdminLogoutButton } from "./AdminLogoutButton";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const metadata: Metadata = {
    title: BROWSER_TITLES.admin,
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
    const headersList = await headers();
    const pathname = headersList.get("x-pathname") ?? headersList.get("x-invoke-path") ?? "";
    const isAdminLogin = pathname.startsWith("/admin/login");

    if (!isAdminLogin) {
        if (!(await isAdminFromCookies())) {
            redirect("/admin/login");
        }
    }

    if (isAdminLogin) {
        return children;
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-qt-bg via-qt-matte to-qt-darker text-white">
            <header className="sticky top-0 z-50 border-b border-white/15 bg-qt-dark/80 px-4 py-3 backdrop-blur-xl sm:px-6 lg:px-8">
                <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4">
                    <Link href="/admin" className="inline-flex items-center gap-3">
                        <Icons.logo className="h-6 text-qt-gold" />
                        <div className="leading-tight min-w-0">
                            <p className="font-serif text-sm tracking-[0.08em] text-white">{APP_NAME}</p>
                            <p className="text-[10px] uppercase tracking-[0.16em] text-neutral-400">
                                {APP_PLATFORM_SUBTITLE}
                            </p>
                        </div>
                    </Link>
                    <div className="flex items-center gap-3">
                        <div className="hidden text-xs font-semibold uppercase tracking-[0.16em] text-qt-gold sm:block">
                            {APP_NAME} — Admin
                        </div>
                        <AdminLogoutButton />
                    </div>
                </div>
            </header>
            {children}
        </div>
    );
}
