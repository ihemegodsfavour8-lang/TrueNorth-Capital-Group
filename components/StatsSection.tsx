"use client";

export default function StatsSection() {
    return (
        <section className="bg-qt-darker py-16 lg:py-28 w-full relative">
            {/* Subtle top border gradient */}
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent" />

            <div className="container mx-auto px-4 lg:px-8 max-w-[1400px]">
                {/* Dark container box with glassmorphism touches */}
                <div className="bg-slate-900 rounded-3xl shadow-2xl relative overflow-hidden py-20 lg:py-28 px-4 text-center border border-slate-800">
                    {/* Background glow effects */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-2xl h-1/2 bg-qt-gold/10 blur-[100px] rounded-full pointer-events-none" />

                    <h2 className="text-white font-serif text-4xl lg:text-5xl xl:text-[56px] font-bold mb-20 tracking-tight drop-shadow-sm relative z-10">
                        100% Canadian Owned
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-800 max-w-6xl mx-auto relative z-10">
                        {/* Stat 1 */}
                        <div className="py-10 md:py-4 px-4 md:px-8 group hover:-translate-y-1 transition-transform duration-300">
                            <div className="bg-clip-text text-transparent bg-gradient-to-br from-qt-goldBright to-qt-gold font-display text-5xl lg:text-6xl xl:text-7xl font-bold mb-5 drop-shadow-sm">
                                26 <span className="text-3xl lg:text-4xl">years</span>
                            </div>
                            <div className="text-slate-300 text-lg lg:text-xl font-medium tracking-wide">
                                in the Canadian market
                            </div>
                        </div>

                        {/* Stat 2 */}
                        <div className="py-10 md:py-4 px-4 md:px-8 group hover:-translate-y-1 transition-transform duration-300">
                            <div className="bg-clip-text text-transparent bg-gradient-to-br from-qt-goldBright to-qt-gold font-display text-5xl lg:text-6xl xl:text-7xl font-bold mb-5 drop-shadow-sm">
                                $50 <span className="text-3xl lg:text-4xl">billion</span>
                            </div>
                            <div className="text-slate-300 text-lg lg:text-xl font-medium tracking-wide">
                                in assets under administration
                            </div>
                        </div>

                        {/* Stat 3 */}
                        <div className="py-10 md:py-4 px-4 md:px-8 flex flex-col items-center justify-center group hover:-translate-y-1 transition-transform duration-300">
                            <div className="bg-clip-text text-transparent bg-gradient-to-br from-qt-goldBright to-qt-gold font-display text-5xl lg:text-6xl xl:text-7xl font-bold mb-5 drop-shadow-sm">
                                13x <span className="text-3xl lg:text-4xl">winner</span>
                            </div>
                            {/* Optional: Add the Canada's Best Managed Companies logo here if we had the asset */}
                            <div className="text-qt-goldBright/80 text-sm lg:text-base mt-2 font-medium tracking-wider uppercase">
                                Canada&apos;s Best Managed Companies
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
