"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Icons } from "@/components/ui/icons";
import { useSession } from "next-auth/react";
import { logoutUser } from "@/lib/client/logout";
import { APP_NAME, APP_PLATFORM_SUBTITLE } from "@/lib/branding";

const SIDEBAR_NAV = [
    { name: "Overview", href: "/dashboard", icon: Icons.layoutDashboard },
    { name: "Portfolio", href: "/dashboard/portfolio", icon: Icons.pieChart },
    { name: "Fund Account", href: "/dashboard/capital", icon: Icons.creditCard },
    { name: "Withdrawal", href: "/dashboard/withdrawal", icon: Icons.briefcase },
    { name: "Performance", href: "/dashboard/performance", icon: Icons.lineChart },
    { name: "Transactions", href: "/dashboard/transactions", icon: Icons.fileText },
    { name: "Settings", href: "/dashboard/settings", icon: Icons.settings },
];

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const router = useRouter();
    const { data: session, status } = useSession();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const [notifications, setNotifications] = useState<Array<{ id: string; title: string; body: string }>>([]);
    const profileRef = useRef<HTMLDivElement>(null);
    const notificationsRef = useRef<HTMLDivElement>(null);
    const [onboardingStatus, setOnboardingStatus] = useState<
        "pending_questionnaire" | "pending_kyc" | "under_review" | "approved" | "rejected" | null
    >(null);
    const [isOnboardingLoading, setIsOnboardingLoading] = useState(true);
    const [profileName, setProfileName] = useState<string | null>(null);
    const [isMeLoaded, setIsMeLoaded] = useState(false);
    const [isAdmin, setIsAdmin] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    const handleLogout = async () => {
        if (isLoggingOut) return;
        setIsLoggingOut(true);
        setIsProfileOpen(false);
        setIsMobileMenuOpen(false);
        await logoutUser("/login");
    };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
                setIsProfileOpen(false);
            }
            if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
                setIsNotificationsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);


    useEffect(() => {
        const load = async () => {
            if (!isNotificationsOpen) return;
            const res = await fetch("/api/dashboard/notifications", { cache: "no-store" });
            if (!res.ok) return;
            const data = await res.json().catch(() => ({}));
            const items = Array.isArray(data?.items) ? data.items : [];
            setNotifications(
                (items as Array<{ id?: unknown; title?: unknown; body?: unknown }>).map((i) => ({
                    id: String(i.id),
                    title: String(i.title || ""),
                    body: String(i.body || ""),
                }))
            );
        };
        load();
    }, [isNotificationsOpen]);

    useEffect(() => {
        if (status === "unauthenticated") {
            router.push("/login");
        }
    }, [status, router]);

    useEffect(() => {
        const run = async () => {
            if (status !== "authenticated") return;
            setIsMeLoaded(false);
            try {
                const res = await fetch("/api/user/me");
                if (!res.ok) {
                    setIsOnboardingLoading(false);
                    return;
                }
                const user = await res.json();
                const nextStatus = (user?.onboardingStatus || null) as typeof onboardingStatus;
                setOnboardingStatus(nextStatus);
                setProfileName(user?.name ? String(user.name) : null);
                const userRole = String(user?.role || "");
                const adminUser = userRole === "admin";
                setIsAdmin(adminUser);

                if (!adminUser && nextStatus && nextStatus !== "approved") {
                    router.push("/onboarding");
                }
            } finally {
                setIsOnboardingLoading(false);
                setIsMeLoaded(true);
            }
        };

        run();
    }, [router, status, pathname]);

    useEffect(() => {
        if (status !== "authenticated") return;
        if (!isMeLoaded) return;
        if (isAdmin) return;
        if (!(profileName || session?.user?.name) && pathname !== "/dashboard/settings") {
            router.push("/dashboard/settings?completeProfile=1");
        }
    }, [isAdmin, isMeLoaded, pathname, profileName, router, session?.user?.name, status]);

    if (status === "loading") {
        return (
            <div className="min-h-screen bg-gradient-to-b from-qt-bg via-qt-matte to-qt-darker flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <Icons.logo className="h-12 w-auto animate-pulse text-qt-gold" />
                    <p className="text-qt-gold font-serif tracking-[0.08em] animate-pulse">{APP_NAME}</p>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-neutral-400 animate-pulse">
                        Loading secure session...
                    </p>
                </div>
            </div>
        );
    }

    if (!session) return null;
    if (isOnboardingLoading) return null;
    if (!isAdmin && onboardingStatus && onboardingStatus !== "approved") return null;

    return (
        <div className="dashboard-modern min-h-screen bg-gradient-to-b from-qt-bg via-qt-matte to-qt-darker text-white font-sans flex flex-col relative overflow-hidden">
            <div className="pointer-events-none absolute -top-40 -left-40 w-[560px] h-[560px] bg-qt-goldBright/20 rounded-full blur-[120px]" />
            <div className="pointer-events-none absolute -top-52 -right-52 w-[760px] h-[760px] bg-white/10 rounded-full blur-[140px]" />
            <header className="h-16 border-b border-white/20 bg-qt-dark/70 backdrop-blur-xl flex items-center justify-between px-4 sm:px-6 lg:px-8 z-50 sticky top-0 shadow-[0_10px_40px_-24px_rgba(255,255,255,0.28)]">
                <div className="flex items-center gap-6">
                    <button
                        className="btn-icon lg:hidden"
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    >
                        {isMobileMenuOpen ? <Icons.close className="w-5 h-5" /> : <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7" /></svg>}
                    </button>

                    <Link href="/" className="flex items-center gap-2.5">
                        <Icons.logo className="h-6 text-qt-gold" />
                        <span className="hidden flex-col leading-tight sm:flex">
                            <span className="font-serif text-sm tracking-[0.08em] text-white">{APP_NAME}</span>
                            <span className="text-[10px] uppercase tracking-[0.16em] text-neutral-400">
                                {APP_PLATFORM_SUBTITLE}
                            </span>
                        </span>
                    </Link>
                </div>

                <div className="flex items-center gap-3 sm:gap-6">
                    <div className="relative" ref={notificationsRef}>
                        <button
                            className="btn-icon relative"
                            onClick={() => setIsNotificationsOpen((s) => !s)}
                        >
                            <Icons.bell className="w-5 h-5" />
                            <span className="absolute -top-1 -right-1 w-2 h-2 bg-qt-gold rounded-full"></span>
                        </button>

                        {isNotificationsOpen ? (
                            <div className="fixed left-4 right-4 top-16 bg-qt-dark border border-white/10 rounded-md shadow-2xl py-2 z-50 animate-in fade-in slide-in-from-top-2 sm:absolute sm:left-auto sm:right-0 sm:top-auto sm:mt-3 sm:w-80">
                                <div className="px-4 py-2 text-[10px] uppercase tracking-widest text-neutral-500 font-bold border-b border-white/10">
                                    Notifications
                                </div>
                                {notifications.length === 0 ? (
                                    <div className="px-4 py-4 text-sm text-neutral-500">No notifications yet.</div>
                                ) : (
                                    <div className="max-h-80 overflow-auto">
                                        {notifications.map((n) => (
                                            <div key={n.id} className="px-4 py-3 border-b border-white/5">
                                                <div className="text-xs font-bold uppercase tracking-widest text-qt-gold mb-1">
                                                    {n.title}
                                                </div>
                                                <div className="text-sm text-neutral-300">{n.body}</div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ) : null}
                    </div>

                    <div className="h-6 w-px bg-white/10 hidden sm:block"></div>

                    <div className="relative" ref={profileRef}>
                        <button
                            onClick={() => setIsProfileOpen(!isProfileOpen)}
                            className="flex items-center gap-3 cursor-pointer group focus:outline-none"
                        >
                            <div className="w-8 h-8 rounded-full bg-qt-gold/10 border border-qt-gold/30 flex items-center justify-center text-qt-gold group-hover:bg-qt-gold group-hover:text-black transition-colors">
                                <Icons.user className="w-4 h-4" />
                            </div>
                            <div className="hidden sm:block text-sm text-left">
                                <p className="font-semibold text-white tracking-wide">
                                    {profileName || session?.user?.name || session?.user?.email || "Unnamed"}
                                </p>
                                <p className="text-[10px] text-neutral-500 uppercase tracking-widest">
                                    Client ID: {((session.user as { id?: string } | undefined)?.id?.substring(0, 6)) || "Pending"}
                                </p>
                            </div>
                            <Icons.chevronDown className={`w-4 h-4 text-neutral-500 hidden sm:block transition-transform duration-200 ${isProfileOpen ? "rotate-180 text-white" : "group-hover:text-white"}`} />
                        </button>

                        {isProfileOpen && (
                            <div className="absolute right-0 mt-3 w-48 bg-qt-dark border border-white/10 rounded-md shadow-2xl py-2 z-50 animate-in fade-in slide-in-from-top-2">
                                <Link
                                    href="/dashboard/settings"
                                    onClick={() => setIsProfileOpen(false)}
                                    className="flex items-center gap-2 px-4 py-2 text-sm text-neutral-300 hover:text-white hover:bg-white/5 transition-colors"
                                >
                                    <Icons.settings className="w-4 h-4" />
                                    Settings
                                </Link>
                                <div className="h-px bg-white/10 my-1"></div>
                                <button
                                    onClick={handleLogout}
                                    disabled={isLoggingOut}
                                    className="btn-danger mx-2 w-[calc(100%-1rem)]"
                                >
                                    <Icons.logout className="w-4 h-4" />
                                    Sign Out
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            <div className="flex flex-1 overflow-hidden relative">
                <aside className="hidden lg:flex w-64 flex-col border-r border-white/15 bg-qt-matte/80 backdrop-blur-xl h-[calc(100vh-4rem)] sticky top-16 overflow-y-auto">
                    <nav className="flex-1 px-4 py-8 space-y-1">
                        {SIDEBAR_NAV.map((item) => {
                            const isActive = pathname === item.href || (pathname && pathname !== '/dashboard' && pathname.startsWith(item.href) && item.href !== '/dashboard');
                            return (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    className={`flex items-center gap-3 px-3 py-2.5 rounded-sm text-sm tracking-widest uppercase transition-colors ${isActive
                                        ? "bg-white/5 text-qt-gold font-bold"
                                        : "text-neutral-500 hover:text-white hover:bg-white/5 font-semibold"
                                        }`}
                                >
                                    <item.icon className="w-4 h-4" />
                                    {item.name}
                                </Link>
                            );
                        })}
                    </nav>
                    <div className="p-4 border-t border-white/10">
                        <button
                            onClick={handleLogout}
                            disabled={isLoggingOut}
                            className="btn-danger w-full"
                        >
                            <Icons.logout className="w-4 h-4" />
                            logout
                        </button>
                    </div>
                </aside>

                {isMobileMenuOpen && (
                    <div className="lg:hidden fixed left-0 top-16 z-40 bg-qt-matte/95 backdrop-blur-sm border-r border-white/10 w-[min(20rem,calc(100vw-2rem))] h-[calc(100vh-4rem)] flex flex-col shadow-2xl animate-in slide-in-from-left-4 fade-in">
                        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
                            {SIDEBAR_NAV.map((item) => {
                                const isActive = pathname === item.href || (pathname && pathname !== '/dashboard' && pathname.startsWith(item.href) && item.href !== '/dashboard');
                                return (
                                    <Link
                                        key={item.name}
                                        href={item.href}
                                        onClick={() => setIsMobileMenuOpen(false)}
                                        className={`flex items-center gap-3 px-3 py-3 rounded-sm text-sm tracking-widest uppercase transition-colors ${isActive
                                            ? "bg-white/5 text-qt-gold font-bold"
                                            : "text-neutral-400 hover:text-white hover:bg-white/5 font-semibold"
                                            }`}
                                    >
                                        <item.icon className="w-5 h-5" />
                                        {item.name}
                                    </Link>
                                );
                            })}
                        </nav>
                        <div className="p-4 border-t border-white/10">
                            <button
                                onClick={handleLogout}
                                disabled={isLoggingOut}
                                className="btn-danger w-full"
                            >
                                <Icons.logout className="w-5 h-5" />
                                logout
                            </button>
                        </div>
                    </div>
                )}

                <main className="flex-1 overflow-y-auto w-full relative">
                    <div className="absolute inset-0 bg-gradient-to-b from-qt-dark to-qt-matte pointer-events-none z-[-1]" />
                    {children}
                </main>
            </div>
        </div>
    );
}
