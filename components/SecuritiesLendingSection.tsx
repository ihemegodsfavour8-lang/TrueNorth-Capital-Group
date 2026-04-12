"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function SecuritiesLendingSection() {
    return (
        <section className="bg-[#111] border-t border-white/5 text-white py-16 lg:py-24 w-full overflow-hidden">
            <div className="container mx-auto px-4 lg:px-8 max-w-[1400px]">
                <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-0">
                    <div className="w-full lg:w-[55%] relative flex justify-center lg:justify-end lg:pr-12 mb-12 lg:mb-0">
                        <div className="absolute inset-0 z-0 opacity-20 pointer-events-none flex items-center justify-center">
                            <svg
                                viewBox="0 0 1000 300"
                                className="w-full max-w-[800px] h-auto stroke-qt-gold"
                                fill="none"
                                strokeWidth="4"
                            >
                                <path d="M0,220 Q120,210 220,170 T420,150 T620,100 T800,70 T1000,40" />
                            </svg>
                        </div>

                        <div className="relative z-10 w-full max-w-[520px]">
                            <div className="bg-[#050505] rounded-t-xl p-4 flex items-center justify-between border-b border-white/10">
                                <h3 className="font-bold text-lg">Income-focused portfolios</h3>
                                <div className="bg-qt-gold/20 w-12 h-6 rounded-full flex items-center p-1 relative">
                                    <div className="bg-qt-gold w-4 h-4 rounded-full absolute right-1"></div>
                                    <svg
                                        className="w-4 h-4 text-black absolute right-1"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="3"
                                            d="M5 13l4 4L19 7"
                                        />
                                    </svg>
                                </div>
                            </div>

                            <div className="bg-[#050505]/90 p-4 border-b border-white/10">
                                <div className="text-gray-400 text-sm mb-4">Portfolio allocation overview</div>

                                <div className="grid grid-cols-[minmax(0,1.3fr)_5rem_minmax(0,1fr)] gap-2 text-xs text-gray-500 mb-2 font-bold px-2">
                                    <div>Strategy</div>
                                    <div className="text-right">Weight</div>
                                    <div className="text-right">Objective</div>
                                </div>

                                <div className="space-y-3">
                                    <div className="grid grid-cols-[minmax(0,1.3fr)_5rem_minmax(0,1fr)] items-center gap-2 text-xs px-2 py-2 bg-white/5 rounded">
                                        <div className="font-bold">Dividend Income</div>
                                        <div className="text-right text-white">35%</div>
                                        <div className="text-right text-gray-400">Cash flow</div>
                                    </div>

                                    <div className="grid grid-cols-[minmax(0,1.3fr)_5rem_minmax(0,1fr)] items-center gap-2 text-xs px-2 py-2">
                                        <div className="font-bold">Fixed Income</div>
                                        <div className="text-right text-white">30%</div>
                                        <div className="text-right text-gray-400">Stability</div>
                                    </div>

                                    <div className="grid grid-cols-[minmax(0,1.3fr)_5rem_minmax(0,1fr)] items-center gap-2 text-xs px-2 py-2 bg-white/5 rounded">
                                        <div className="font-bold">Alternative Yield</div>
                                        <div className="text-right text-white">20%</div>
                                        <div className="text-right text-gray-400">Diversification</div>
                                    </div>

                                    <div className="grid grid-cols-[minmax(0,1.3fr)_5rem_minmax(0,1fr)] items-center gap-2 text-xs px-2 py-2">
                                        <div className="font-bold">Growth Allocation</div>
                                        <div className="text-right text-white">15%</div>
                                        <div className="text-right text-gray-400">Long-term upside</div>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-[#050505] rounded-b-xl p-6 text-center shadow-lg">
                                <div className="text-gray-400 mb-2">Income strategy focus</div>
                                <div className="text-3xl sm:text-4xl lg:text-5xl font-bold text-qt-gold">
                                    Structured Yield
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="w-full lg:w-[45%] lg:pl-12 text-center lg:text-left">
                        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight mb-6">
                            Income-Focused
                            <br />
                            Investment
                            <br />
                            Strategies
                        </h2>

                        <p className="text-lg lg:text-xl text-neutral-400 mb-8 max-w-md mx-auto lg:mx-0">
                            Selected portfolio allocations are designed to generate income alongside
                            long-term capital growth and disciplined risk management.
                        </p>

                        <Link href="/income-strategies">
                            <Button>Learn More</Button>
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}