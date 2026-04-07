"use client";

import { useRouter } from "next/navigation";
import { Icons } from "@/components/ui/icons";
import { useEffect, useState } from "react";
import Link from "next/link";
import { logoutUser } from "@/lib/client/logout";
import { APP_NAME } from "@/lib/branding";

export default function OnboardingPage() {
    const router = useRouter();
    const [userStatus, setUserStatus] = useState<
        "pending_questionnaire" | "pending_kyc" | "under_review" | "approved" | "rejected" | null
    >(null);
    const [isUserStatusLoading, setIsUserStatusLoading] = useState(true);
    const [userName, setUserName] = useState<string | null>(null);
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    const handleLogout = async () => {
        if (isLoggingOut) return;
        setIsLoggingOut(true);
        await logoutUser("/login");
    };

    useEffect(() => {
        const run = async () => {
            try {
                const res = await fetch("/api/user/me");
                if (!res.ok) {
                    router.push("/login");
                    return;
                }
                const user = await res.json();
                const status = (user?.onboardingStatus || null) as typeof userStatus;
                setUserStatus(status);
                setUserName(user?.name || null);
                if (status === "approved") {
                    router.push("/dashboard");
                }
            } finally {
                setIsUserStatusLoading(false);
            }
        };

        run();
    }, [router]);

    return (
        <div className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_18%_12%,rgba(255,209,102,0.14),transparent_45%),radial-gradient(circle_at_85%_2%,rgba(255,255,255,0.12),transparent_40%),linear-gradient(180deg,#0B1735_0%,#091737_42%,#060C1D_100%)] text-white">
            <div className="pointer-events-none absolute inset-0 opacity-[0.14] [background-image:linear-gradient(to_right,rgba(255,255,255,0.12)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:64px_64px]" />
            <div className="pointer-events-none absolute -left-24 top-16 h-64 w-64 rounded-full bg-qt-gold/20 blur-[90px]" />
            <div className="pointer-events-none absolute -right-20 top-28 h-72 w-72 rounded-full bg-white/10 blur-[110px]" />

            <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-6 pt-6 lg:px-10">
                <Link href="/onboarding/start" className="inline-flex items-center gap-3 rounded-full border border-white/15 bg-white/5 px-4 py-2 backdrop-blur-md">
                    <Icons.logo className="h-6 text-qt-gold" />
                    <span className="font-serif text-xs tracking-[0.08em] text-white/95 sm:text-sm">{APP_NAME}</span>
                </Link>
                <button
                    type="button"
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-black/30 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-neutral-300 transition-colors hover:border-red-500/40 hover:text-red-300 disabled:opacity-50"
                >
                    <Icons.logout className="h-4 w-4" />
                    Logout
                </button>
            </header>

            <main className="relative z-10 mx-auto flex min-h-[calc(100vh-88px)] w-full max-w-6xl items-center px-6 pb-10 pt-6 lg:px-10 lg:pb-16 lg:pt-10">
                <section className="w-full max-w-3xl rounded-2xl border border-white/15 bg-gradient-to-br from-[#102654]/85 via-[#0C214C]/82 to-[#081733]/88 p-8 shadow-[0_30px_90px_-45px_rgba(0,0,0,0.85)] backdrop-blur-xl sm:p-10 lg:p-12">
                    <div className="mb-7 text-center">
                        <div className="inline-flex items-center gap-2 rounded-full border border-qt-gold/35 bg-qt-gold/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-qt-gold">
                            <Icons.shield className="h-3.5 w-3.5" />
                            Verification Center
                        </div>
                        <h1 className="mt-4 font-serif text-3xl tracking-[0.1em] uppercase text-white">Verification Status</h1>
                        <p className="mt-3 text-sm text-neutral-300">
                            {userName ? `Hello ${userName}.` : "Hello."} Track your onboarding progress below.
                        </p>
                    </div>

                    {isUserStatusLoading ? null : (
                        <>
                            <div className="rounded-xl border border-white/12 bg-black/20 p-6">
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-bold uppercase tracking-[0.16em] text-neutral-400">Submitted</span>
                                        <span className={`rounded-sm px-2 py-1 text-[10px] font-bold uppercase tracking-[0.16em] ${userStatus === "pending_kyc" ? "border border-white/10 bg-white/5 text-neutral-300" : "border border-green-500/30 bg-green-500/10 text-green-300"}`}>
                                            {userStatus === "pending_kyc" ? "Not yet" : "Done"}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-bold uppercase tracking-[0.16em] text-neutral-400">Under Review</span>
                                        <span className={`rounded-sm px-2 py-1 text-[10px] font-bold uppercase tracking-[0.16em] ${userStatus === "under_review" ? "border border-yellow-500/30 bg-yellow-500/10 text-yellow-300" : userStatus === "approved" ? "border border-green-500/30 bg-green-500/10 text-green-300" : "border border-white/10 bg-white/5 text-neutral-300"}`}>
                                            {userStatus === "under_review" ? "In progress" : userStatus === "approved" ? "Complete" : "Pending"}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-bold uppercase tracking-[0.16em] text-neutral-400">Approved</span>
                                        <span className={`rounded-sm px-2 py-1 text-[10px] font-bold uppercase tracking-[0.16em] ${userStatus === "approved" ? "border border-green-500/30 bg-green-500/10 text-green-300" : userStatus === "rejected" ? "border border-red-500/30 bg-red-500/10 text-red-300" : "border border-white/10 bg-white/5 text-neutral-300"}`}>
                                            {userStatus === "approved" ? "Yes" : userStatus === "rejected" ? "No" : "Pending"}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-8">
                                {userStatus === "pending_kyc" ? (
                                    <Link
                                        href="/onboarding/kyc"
                                        className="btn-primary w-full"
                                    >
                                        Continue Verification
                                    </Link>
                                ) : userStatus === "under_review" ? (
                                    <div className="rounded-xl border border-white/12 bg-black/20 p-6 text-center text-neutral-300">
                                        <p className="text-lg font-serif text-white">Your profile is under review</p>
                                        <p className="mt-2 text-sm text-neutral-400">Verification typically takes 24-48 hours.</p>
                                    </div>
                                ) : userStatus === "rejected" ? (
                                    <div className="space-y-4">
                                        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-center text-red-200">
                                            <p className="text-lg font-serif text-white">Verification Rejected</p>
                                            <p className="mt-2 text-sm text-neutral-300">Please review your information and resubmit.</p>
                                        </div>
                                        <Link
                                            href="/onboarding/kyc"
                                            className="btn-primary w-full"
                                        >
                                            Resubmit Verification
                                        </Link>
                                    </div>
                                ) : null}
                            </div>
                        </>
                    )}
                </section>
            </main>
        </div>
    );
}
