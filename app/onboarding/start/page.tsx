"use client";

import Link from "next/link";
import { Icons } from "@/components/ui/icons";
import { APP_NAME } from "@/lib/branding";

export default function OnboardingStartPage() {
    return (
        <div className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_15%_12%,rgba(255,209,102,0.14),transparent_34%),linear-gradient(180deg,#0B1735_0%,#081632_52%,#050A18_100%)] text-white">
            <div className="pointer-events-none absolute inset-0 opacity-[0.10] [background-image:linear-gradient(to_right,rgba(255,255,255,0.12)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:72px_72px]" />
            <div className="pointer-events-none absolute -left-24 top-20 h-72 w-72 rounded-full bg-qt-gold/20 blur-[110px]" />
            <div className="pointer-events-none absolute -right-32 bottom-10 h-96 w-96 rounded-full bg-white/10 blur-[130px]" />

            <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-6 pt-6 lg:px-10">
                <Link href="/" className="inline-flex items-center gap-3 rounded-full border border-white/15 bg-white/5 px-4 py-2 backdrop-blur-md transition-colors hover:border-qt-gold/40">
                    <Icons.logo className="h-6 text-qt-gold" />
                    <span className="font-serif text-xs tracking-[0.08em] text-white/95 sm:text-sm">{APP_NAME}</span>
                </Link>
                <Link
                    href="/login"
                    className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-neutral-200 transition-colors hover:border-qt-gold/50 hover:text-qt-gold"
                >
                    Log in
                </Link>
            </header>

            <main className="relative z-10 mx-auto flex min-h-[calc(100vh-88px)] w-full max-w-6xl items-center px-6 pb-10 pt-8 lg:px-10 lg:pb-16">
                <section className="w-full overflow-hidden rounded-[2rem] border border-white/15 bg-gradient-to-br from-[#11295C]/82 via-[#0B1D43]/86 to-[#061024]/92 shadow-[0_30px_90px_-45px_rgba(0,0,0,0.9)] backdrop-blur-xl">
                    <div className="grid lg:grid-cols-[1.08fr_0.92fr]">
                        <div className="p-8 sm:p-10 lg:p-14">
                            <div className="inline-flex items-center gap-2 rounded-full border border-qt-gold/35 bg-qt-gold/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-qt-gold">
                                <Icons.shield className="h-3.5 w-3.5" />
                                Account Setup
                            </div>

                            <h1 className="mt-6 max-w-xl font-serif text-4xl leading-tight text-white sm:text-5xl">
                                Create your investment account
                            </h1>

                            <p className="mt-5 max-w-xl text-base leading-relaxed text-neutral-300 sm:text-lg">
                                Start with basic account details, then complete identity verification when prompted.
                            </p>

                            <div className="mt-10 grid gap-3 sm:grid-cols-3">
                                <div className="rounded-xl border border-white/12 bg-black/20 p-4">
                                    <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-full bg-qt-gold/10 text-qt-gold">
                                        <Icons.user className="h-4 w-4" />
                                    </div>
                                    <p className="text-sm font-semibold text-white">Profile</p>
                                    <p className="mt-1 text-xs leading-relaxed text-neutral-400">Name, email, and country.</p>
                                </div>
                                <div className="rounded-xl border border-white/12 bg-black/20 p-4">
                                    <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-full bg-qt-gold/10 text-qt-gold">
                                        <Icons.lock className="h-4 w-4" />
                                    </div>
                                    <p className="text-sm font-semibold text-white">Security</p>
                                    <p className="mt-1 text-xs leading-relaxed text-neutral-400">Set a private password.</p>
                                </div>
                                <div className="rounded-xl border border-white/12 bg-black/20 p-4">
                                    <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-full bg-qt-gold/10 text-qt-gold">
                                        <Icons.check className="h-4 w-4" />
                                    </div>
                                    <p className="text-sm font-semibold text-white">Verify</p>
                                    <p className="mt-1 text-xs leading-relaxed text-neutral-400">Continue to KYC after signup.</p>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center border-t border-white/10 bg-black/25 p-8 sm:p-10 lg:border-l lg:border-t-0">
                            <div className="w-full rounded-2xl border border-white/12 bg-white/[0.05] p-6 shadow-[0_24px_80px_-55px_rgba(255,255,255,0.45)]">
                                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-400">
                                    Ready to begin
                                </p>
                                <h2 className="mt-3 font-serif text-2xl text-white">Set up access</h2>

                                <Link
                                    href="/onboarding/register"
                                    className="btn-primary mt-6 w-full"
                                >
                                    Create Account
                                </Link>

                                <Link
                                    href="/login"
                                    className="btn-secondary mt-3 w-full"
                                >
                                    I already have an account
                                </Link>

                                <div className="mt-6 rounded-xl border border-white/10 bg-black/20 p-4">
                                    <div className="flex items-center gap-3 text-sm text-neutral-300">
                                        <Icons.lock className="h-4 w-4 text-qt-gold" />
                                        <span>Protected signup session</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 border-t border-white/10 px-8 py-5 text-[11px] uppercase tracking-[0.18em] text-neutral-400 sm:px-10 lg:px-12">
                        <Link href="#" className="transition-colors hover:text-white">Terms</Link>
                        <Link href="#" className="transition-colors hover:text-white">Privacy</Link>
                    </div>
                </section>
            </main>
        </div>
    );
}
