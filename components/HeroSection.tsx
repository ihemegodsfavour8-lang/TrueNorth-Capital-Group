"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import MarketIntelligenceWidget from "@/components/MarketIntelligenceWidget";

export default function HeroSection() {
    return (
        <section className="relative w-full overflow-hidden bg-slate-900 min-h-[500px] lg:min-h-[600px] flex items-center">
            <div className="absolute inset-0 z-0 overflow-hidden">
                <div
                    className="hero-ken-burns absolute inset-0 bg-cover bg-center bg-no-repeat"
                    style={{ backgroundImage: "url('https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=3271&auto=format&fit=crop')" }}
                />
            </div>

            <div className="absolute inset-0 z-0 bg-gradient-to-r from-slate-900/95 via-slate-900/60 to-transparent" />
            <div className="absolute inset-0 z-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent" />

            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-qt-gold/20 rounded-full blur-[120px] pointer-events-none" />

            <div className="container relative z-10 mx-auto px-4 lg:px-8 flex flex-col items-start pt-16 pb-24 animate-fade-in-up">
                <h1 className="font-display text-5xl sm:text-6xl lg:text-[72px] leading-[1.05] font-normal text-white max-w-3xl mb-6 tracking-tight">
                    CANADA&apos;S<br />
                    <span className="text-qt-gold p-1 bg-clip-text text-transparent bg-gradient-to-r from-qt-goldBright to-qt-gold font-bold drop-shadow-sm">PRIVATE INVESTMENT</span><br />
                    <span className="text-qt-gold p-1 bg-clip-text text-transparent bg-gradient-to-r from-qt-goldBright to-qt-gold font-bold drop-shadow-sm">PLATFORM</span>
                </h1>

                <p className="text-white text-xl sm:text-2xl font-serif max-w-xl mb-12 leading-relaxed">
                   Access professionally managed portfolios, alternative investments,
and institutional strategies built for long-term growth.
                </p>

                <Button
                    asChild
                    size="lg"
                    className="w-full sm:w-auto"
                >
                    <Link href="/signup">Open an account</Link>
                </Button>
            </div>

            <MarketIntelligenceWidget />
        </section>
    );
}
