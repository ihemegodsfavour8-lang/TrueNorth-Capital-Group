"use client";

import { useRouter } from "next/navigation";
import { Icons } from "@/components/ui/icons";
import { useEffect } from "react";
import Link from "next/link";
import { useState } from "react";

export default function OnboardingPage() {
    const router = useRouter();
    const [userStatus, setUserStatus] = useState<
        "pending_questionnaire" | "pending_kyc" | "under_review" | "approved" | "rejected" | null
    >(null);
    const [isUserStatusLoading, setIsUserStatusLoading] = useState(true);
    const [userName, setUserName] = useState<string | null>(null);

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
        <div className="min-h-screen bg-qt-matte text-white font-sans flex items-center justify-center p-4">
            <div className="w-full max-w-2xl bg-qt-dark/50 backdrop-blur-md rounded-lg border border-white/10 p-8 shadow-2xl">
                <div className="flex items-center justify-center mb-8">
                    <Icons.logo className="h-10 text-qt-gold mr-3" />
                    <h1 className="text-2xl font-serif text-white tracking-widest uppercase">Verification Status</h1>
                </div>

                {isUserStatusLoading ? null : (
                    <>
                        <div className="text-center mb-8">
                            <p className="text-sm text-neutral-400">
                                {userName ? `Hi ${userName}, ` : ""}your profile status is shown below.
                            </p>
                        </div>

                        <div className="bg-white/5 border border-white/10 rounded-lg p-6">
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold uppercase tracking-widest text-neutral-500">Submitted</span>
                                    <span className={`text-[10px] px-2 py-1 rounded-sm uppercase tracking-widest font-bold ${userStatus === "pending_kyc" ? "bg-white/5 text-neutral-400 border border-white/10" : "bg-green-500/10 text-green-400 border border-green-500/30"}`}>
                                        {userStatus === "pending_kyc" ? "Not yet" : "Done"}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold uppercase tracking-widest text-neutral-500">Under Review</span>
                                    <span className={`text-[10px] px-2 py-1 rounded-sm uppercase tracking-widest font-bold ${userStatus === "under_review" ? "bg-yellow-500/10 text-yellow-400 border border-yellow-500/30" : userStatus === "approved" ? "bg-green-500/10 text-green-400 border border-green-500/30" : "bg-white/5 text-neutral-400 border border-white/10"}`}>
                                        {userStatus === "under_review" ? "In progress" : userStatus === "approved" ? "Complete" : "Pending"}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold uppercase tracking-widest text-neutral-500">Approved</span>
                                    <span className={`text-[10px] px-2 py-1 rounded-sm uppercase tracking-widest font-bold ${userStatus === "approved" ? "bg-green-500/10 text-green-400 border border-green-500/30" : userStatus === "rejected" ? "bg-red-500/10 text-red-400 border border-red-500/30" : "bg-white/5 text-neutral-400 border border-white/10"}`}>
                                        {userStatus === "approved" ? "Yes" : userStatus === "rejected" ? "No" : "Pending"}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="mt-8">
                            {userStatus === "pending_kyc" ? (
                                <Link
                                    href="/onboarding/kyc"
                                    className="w-full inline-flex items-center justify-center px-8 py-3 bg-qt-gold text-black font-semibold rounded hover:bg-yellow-500 transition-colors shadow-glow uppercase tracking-widest"
                                >
                                    Continue Verification
                                </Link>
                            ) : userStatus === "under_review" ? (
                                <div className="bg-white/5 border border-white/10 rounded-lg p-6 text-center text-neutral-300">
                                    <p className="text-lg font-serif text-white mb-2">Your profile is under review</p>
                                    <p className="text-sm text-neutral-400">Verification typically takes 24–48 hours.</p>
                                </div>
                            ) : userStatus === "rejected" ? (
                                <div className="space-y-4">
                                    <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-6 text-center text-red-300">
                                        <p className="text-lg font-serif text-white mb-2">Verification Rejected</p>
                                        <p className="text-sm text-neutral-400">Please resubmit your information.</p>
                                    </div>
                                    <Link
                                        href="/onboarding/kyc"
                                        className="w-full inline-flex items-center justify-center px-8 py-3 bg-qt-gold text-black font-semibold rounded hover:bg-yellow-500 transition-colors shadow-glow uppercase tracking-widest"
                                    >
                                        Resubmit Verification
                                    </Link>
                                </div>
                            ) : null}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
