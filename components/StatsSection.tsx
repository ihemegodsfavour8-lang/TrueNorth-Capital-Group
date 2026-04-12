"use client";

export default function StatsSection() {
    return (
        <section className="bg-qt-darker py-16 lg:py-28 w-full relative">
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent" />

            <div className="container mx-auto px-4 lg:px-8 max-w-[1400px]">
                <div className="bg-slate-900 rounded-3xl shadow-2xl relative overflow-hidden py-14 px-4 text-center border border-slate-800 sm:py-20 lg:py-28">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-2xl h-1/2 bg-qt-gold/10 blur-[100px] rounded-full pointer-events-none" />

                    <h2 className="text-white font-serif text-3xl sm:text-4xl lg:text-5xl xl:text-[56px] font-bold mb-12 tracking-tight drop-shadow-sm relative z-10 sm:mb-20">
                        Canadian Owned & Operated
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-800 max-w-6xl mx-auto relative z-10">
                        <div className="py-10 md:py-4 px-4 md:px-8 group hover:-translate-y-1 transition-transform duration-300">
                            <div className="bg-clip-text text-transparent bg-gradient-to-br from-qt-goldBright to-qt-gold font-display text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold mb-5 drop-shadow-sm">
                                Market Expertise
                            </div>
                            <div className="text-slate-300 text-lg lg:text-xl font-medium tracking-wide">
                                Deep understanding of Canadian and global investment markets
                            </div>
                        </div>

                        <div className="py-10 md:py-4 px-4 md:px-8 group hover:-translate-y-1 transition-transform duration-300 ">
                            <div className="bg-clip-text text-transparent bg-gradient-to-br from-qt-goldBright to-qt-gold font-display text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold mb-5 drop-shadow-sm">
                                Capital Management
                            </div>
                            <div className="text-slate-300 text-lg lg:text-xl font-medium tracking-wide">
                                Structured portfolio oversight and disciplined risk management
                            </div>
                        </div>

                        <div className="py-10 md:py-4 px-4 md:px-8 flex flex-col items-center justify-center group hover:-translate-y-1 transition-transform duration-300">
                            <div className="bg-clip-text text-transparent bg-gradient-to-br from-qt-goldBright to-qt-gold font-display text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold mb-5 drop-shadow-sm">
                                Investor Trust
                            </div>
                            <div className="text-slate-300 text-lg lg:text-xl font-medium tracking-wide">
                                Built on transparency, security, and long-term client relationships
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
