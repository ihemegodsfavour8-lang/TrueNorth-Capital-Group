"use client";

import Link from "next/link";
import { Icons } from "@/components/ui/icons";

export default function OnboardingStartPage() {
    return (
        <div className="min-h-screen bg-qt-matte text-white flex items-center justify-center p-4">
            <div className="w-full max-w-xl bg-qt-dark/50 border border-white/10 rounded-lg p-10">
                <div className="flex items-center justify-center mb-8">
                    <Icons.logo className="h-10 text-qt-gold mr-3" />
                    <h1 className="text-2xl font-serif tracking-widest uppercase">TrustVest</h1>
                </div>

                <p className="text-center text-neutral-300 leading-relaxed">
                    Welcome to TrustVest.
                    <br />
                    Begin your secure onboarding process to access your private investment dashboard.
                </p>

                <div className="mt-10">
                    <Link
                        href="/onboarding/register"
                        className="w-full inline-flex items-center justify-center px-8 py-3 bg-black text-qt-gold font-semibold rounded border border-qt-gold/60 hover:border-qt-gold hover:bg-black/80 transition-colors shadow-glow uppercase tracking-widest"
                    >
                        Start Secure Registration
                    </Link>
                </div>

                <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center justify-center gap-6 text-xs text-neutral-500 uppercase tracking-widest">
                    <Link href="#" className="hover:text-white transition-colors">Privacy Policy</Link>
                    <Link href="#" className="hover:text-white transition-colors">Terms</Link>
                    <Link href="#" className="hover:text-white transition-colors">Risk Disclosure</Link>
                </div>
            </div>
        </div>
    );
}
