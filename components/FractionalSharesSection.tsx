"use client";

import { Button } from "@/components/ui/button";

export default function FractionalSharesSection() {
    return (
        <section className="w-full flex flex-col lg:flex-row bg-qt-darker border-y border-white/5 relative overflow-hidden">
            {/* Subtle glow effect */}
            <div className="absolute top-1/2 left-1/4 w-96 h-96 bg-qt-gold/10 rounded-full blur-[120px] -translate-y-1/2 pointer-events-none" />

            {/* Left Text Content */}
            <div className="flex-1 px-8 py-24 lg:py-36 lg:pl-[10%] lg:pr-20 flex flex-col justify-center relative z-10">
                <div className="inline-block px-4 py-1.5 rounded-full bg-qt-gold/10 border border-qt-gold/20 text-sm font-semibold tracking-wider text-qt-goldBright mb-8 w-fit">
                    NEW FEATURE
                </div>
                <h2 className="text-white font-serif text-[44px] lg:text-[60px] leading-[1.05] font-bold mb-8 tracking-tight drop-shadow-sm">
                    Fractional shares are<br />here
                </h2>
                <p className="text-neutral-400 text-lg lg:text-[22px] mb-12 max-w-lg leading-relaxed font-light">
                    Trade fractional shares in real-time, commission-free and
                    get the most out of every dollar. Build your portfolio piece by piece.
                </p>
                <div>
                    <Button size="lg" className="bg-qt-gold hover:bg-qt-goldBright text-black px-10 py-6 text-base font-semibold rounded-xl shadow-glow transition-all duration-300 hover:-translate-y-1">
                        Learn More
                    </Button>
                </div>
            </div>

            {/* Right Image Content */}
            <div className="flex-1 relative min-h-[400px] lg:min-h-full">
                <div className="absolute inset-0 bg-gradient-to-l from-transparent to-qt-darker z-10 lg:w-32 hidden lg:block" />
                <div
                    className="absolute inset-0 bg-cover bg-left lg:bg-center bg-no-repeat"
                    style={{
                        backgroundImage: "url('https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?q=80&w=2670&auto=format&fit=crop')",
                    }}
                >
                    {/* Dark gradient overlay for a seamless blend */}
                    <div className="absolute inset-0 bg-gradient-to-t from-qt-darker via-qt-darker/60 to-qt-darker/20" />
                </div>
            </div>
        </section>
    );
}
