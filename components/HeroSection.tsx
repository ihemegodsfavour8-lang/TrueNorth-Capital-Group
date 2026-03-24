"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function HeroSection() {
    return (
        <section className="relative w-full overflow-hidden bg-slate-900 min-h-[500px] lg:min-h-[600px] flex items-center">
            {/* Background Image Overlay */}
            <div
                className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
                style={{ backgroundImage: "url('https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=3271&auto=format&fit=crop')" }}
            />

            {/* Dark gradient for text readability while keeping the image visible */}
            <div className="absolute inset-0 z-0 bg-gradient-to-r from-slate-900/95 via-slate-900/60 to-transparent" />
            <div className="absolute inset-0 z-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent" />

            {/* Subtle glow effect behind text */}
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-qt-gold/20 rounded-full blur-[120px] pointer-events-none" />

            <div className="container relative z-10 mx-auto px-4 lg:px-8 flex flex-col items-start pt-16 pb-24 animate-fade-in-up">
                <h1 className="font-display text-5xl sm:text-6xl lg:text-[72px] leading-[1.05] font-normal text-white max-w-3xl mb-6 tracking-tight">
                    CANADA&apos;S<br />
                    LEADING<br />
                    <span className="text-qt-gold p-1 bg-clip-text text-transparent bg-gradient-to-r from-qt-goldBright to-qt-gold font-bold drop-shadow-sm">ONLINE TRADING</span><br />
                    <span className="text-qt-gold p-1 bg-clip-text text-transparent bg-gradient-to-r from-qt-goldBright to-qt-gold font-bold drop-shadow-sm">PLATFORM</span>
                </h1>

                <p className="text-white text-xl sm:text-2xl font-serif max-w-xl mb-12 leading-relaxed">
                    Invest and trade smarter with $0 commissions and low fees across stocks, ETFs and options.
                </p>

                <Button
                    asChild
                    size="lg"
                    className="px-10 py-7 text-xl font-bold rounded-lg shadow-glow hover:-translate-y-1 transition-all duration-300 bg-qt-gold hover:bg-qt-goldBright text-black border-none"
                >
                    <Link href="/onboarding/start">Open an account</Link>
                </Button>
            </div>

            {/* Decorative Floating Widget */}
            <div className="hidden lg:block absolute right-[8%] bottom-[10%] z-20 w-[380px] bg-slate-900/60 backdrop-blur-xl border border-white/10 rounded-3xl p-7 shadow-glass hover:shadow-glow transition-all duration-500 hover:-translate-y-2 animate-fade-in" style={{ animationDelay: "0.2s" }}>
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center text-xs font-bold text-white shadow-inner border border-white/5">AB</div>
                            <div className="text-gray-300 font-medium">ABCD Inc.</div>
                        </div>
                        <div className="text-white text-4xl font-bold mt-2 tracking-tight">$325.51 <span className="text-base font-medium text-gray-400">USD</span></div>
                        <div className="flex items-center gap-1.5 text-qt-goldBright text-sm mt-2 font-medium bg-qt-gold/10 px-2 py-1 rounded-md w-fit">
                            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 10.5V1.5M6 1.5L1.5 6M6 1.5L10.5 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                            +4.63 (+2.25%) <span className="text-gray-400 ml-1 font-normal hidden xl:inline">Today</span>
                        </div>
                    </div>
                </div>

                {/* Placeholder Chart Lines */}
                <div className="relative h-40 w-full mb-6 mt-8">
                    <svg className="w-full h-full drop-shadow-[0_4px_12px_rgba(212,175,55,0.3)]" viewBox="0 0 100 50" preserveAspectRatio="none">
                        <polyline
                            fill="none"
                            stroke="#D4AF37"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            points="0,40 10,38 20,42 30,28 40,32 50,18 60,22 70,8 80,12 90,15 100,5"
                        />
                        {/* Gradient area under line */}
                        <polygon
                            fill="url(#chart-grad)"
                            points="0,50 0,40 10,38 20,42 30,28 40,32 50,18 60,22 70,8 80,12 90,15 100,5 100,50"
                        />
                        <defs>
                            <linearGradient id="chart-grad" x1="0" x2="0" y1="0" y2="1">
                                <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.3" />
                                <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
                            </linearGradient>
                        </defs>
                    </svg>
                </div>

                <div className="flex gap-4 mt-8">
                    <Button variant="outline" className="flex-1 h-12 border-qt-gold/50 text-qt-gold hover:bg-qt-gold/10 hover:text-qt-goldBright transition-colors bg-white/5 backdrop-blur-sm">Buy</Button>
                    <Button className="flex-1 h-12 bg-qt-gold text-black hover:bg-qt-goldBright font-semibold shadow-soft transition-colors">Sell</Button>
                </div>
            </div>
        </section>
    );
}
