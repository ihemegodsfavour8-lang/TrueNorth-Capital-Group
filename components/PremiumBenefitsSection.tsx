"use client";

import { Button } from "@/components/ui/button";
import { APP_NAME } from "@/lib/branding";
import Link from "next/link";

export default function PremiumBenefitsSection() {
    return (
        <section className="bg-slate-900 py-16 sm:py-24 lg:py-32 w-full text-white relative overflow-hidden">
            <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '32px 32px' }}></div>

            <div className="container relative z-10 mx-auto px-4 lg:px-8 max-w-7xl">
                <div className="flex flex-col lg:flex-row gap-10 lg:gap-24 items-center">
                    <div className="flex-1 max-w-2xl">
                        <div className="inline-block px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-sm font-semibold tracking-wider uppercase mb-6 text-qt-goldBright">
                            Professional Grade
                        </div>
                        <h2 className="font-serif text-3xl sm:text-4xl lg:text-6xl leading-[1.1] font-bold mb-6 tracking-tight">
                            Explore premium client benefits with {APP_NAME}
                        </h2>
                        <p className="text-lg lg:text-xl text-gray-400 mb-10 leading-relaxed font-light">
                            Access exclusive investment opportunities, professionally managed portfolios, and institutional-grade strategies tailored for long-term capital growth.
                        </p>
                        <Link href="/platform">
                            <Button>Learn More</Button>
                        </Link>
                    </div>

                    <div className="flex-1 w-full space-y-5">
                        <div className="bg-white/[0.03] backdrop-blur-sm border border-white/10 rounded-3xl p-6 lg:p-8 hover:bg-white/[0.06] hover:border-white/20 transition-all duration-300 cursor-pointer group hover:-translate-y-1">
                            <h3 className="text-2xl font-bold mb-2 font-serif text-white group-hover:text-qt-goldBright transition-colors">Private Access</h3>
                            <p className="text-gray-400 text-sm lg:text-base leading-relaxed">
                                Gain access to exclusive investment opportunities not available to the public markets.
                            </p>
                        </div>

                        <div className="bg-white/[0.03] backdrop-blur-sm border border-white/10 rounded-3xl p-6 lg:p-8 hover:bg-white/[0.06] hover:border-white/20 transition-all duration-300 cursor-pointer group hover:-translate-y-1">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-qt-gold/20 blur-3xl rounded-full pointer-events-none" />
                            <div className="relative z-10">
                                <h3 className="text-2xl font-bold mb-2 font-serif text-white group-hover:text-qt-goldBright transition-colors">Portfolio Management</h3>
                                <p className="text-amber-50 text-sm lg:text-base leading-relaxed">
                                    Professionally managed portfolios designed for diversification, risk control, and long-term performance.
                                </p>
                            </div>
                        </div>

                        <div className="bg-white/[0.03] backdrop-blur-sm border border-white/10 rounded-3xl p-6 lg:p-8 hover:bg-white/[0.06] hover:border-white/20 transition-all duration-300 cursor-pointer group hover:-translate-y-1">
                            <h3 className="text-2xl font-bold mb-2 font-serif text-white group-hover:text-qt-goldBright transition-colors">Institutional Strategies</h3>
                            <p className="text-gray-400 text-sm lg:text-base leading-relaxed">
                                Benefit from structured investment strategies typically reserved for institutional investors.
                            </p>
                        </div>

                    </div>
                </div>
            </div>
        </section>
    );
}
