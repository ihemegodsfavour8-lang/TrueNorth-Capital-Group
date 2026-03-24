"use client";

import { Button } from "@/components/ui/button";

export default function QuestradePlusSection() {
    return (
        <section className="bg-slate-900 py-24 sm:py-32 w-full text-white relative overflow-hidden">
            {/* Background pattern */}
            <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '32px 32px' }}></div>

            <div className="container relative z-10 mx-auto px-4 lg:px-8 max-w-7xl">
                <div className="flex flex-col lg:flex-row gap-16 lg:gap-24 items-center">

                    {/* Left Text */}
                    <div className="flex-1 max-w-2xl">
                        <div className="inline-block px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-sm font-semibold tracking-wider uppercase mb-6 text-qt-goldBright">
                            Professional Grade
                        </div>
                        <h2 className="font-serif text-4xl lg:text-6xl leading-[1.1] font-bold mb-6 tracking-tight">
                            Try Questrade Plus free for 30 days*
                        </h2>
                        <p className="text-lg lg:text-xl text-gray-400 mb-10 leading-relaxed font-light">
                            Combine your drive with better value, tools and guidance. Cancel anytime.
                        </p>
                        <Button size="lg" className="border-0 shadow-glow text-black bg-qt-gold hover:bg-qt-goldBright px-10 py-6 text-lg transition-all duration-300 hover:-translate-y-1">
                            Learn more
                        </Button>
                    </div>

                    {/* Right Cards */}
                    <div className="flex-1 w-full space-y-5">
                        {/* Card 1 */}
                        <div className="bg-white/[0.03] backdrop-blur-sm border border-white/10 rounded-3xl p-6 lg:p-8 flex items-start gap-5 hover:bg-white/[0.06] hover:border-white/20 transition-all duration-300 cursor-pointer group hover:-translate-y-1">
                            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-gray-700/50 to-gray-800/50 border border-white/10 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                                <span className="text-2xl">💰</span>
                            </div>
                            <div>
                                <h3 className="text-2xl font-bold mb-2 font-serif text-white group-hover:text-qt-goldBright transition-colors">Savings</h3>
                                <p className="text-gray-400 text-sm lg:text-base leading-relaxed">
                                    Keep more of your money with deeply discounted pricing and no inactivity fees.
                                </p>
                            </div>
                        </div>

                        {/* Card 2 (Highlight Gold) */}
                        <div className="bg-gradient-to-br from-[#1a1505] to-[#2b2208] border border-qt-gold/30 rounded-3xl p-6 lg:p-8 flex items-start gap-5 shadow-glow relative overflow-hidden group hover:-translate-y-1 transition-all duration-300">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-qt-gold/20 blur-3xl rounded-full pointer-events-none" />
                            <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center flex-shrink-0 text-[#2b2208] shadow-md group-hover:scale-110 transition-transform duration-300">
                                <span className="text-2xl">⚙️</span>
                            </div>
                            <div className="relative z-10">
                                <h3 className="text-2xl font-bold mb-2 font-serif text-white">Tools</h3>
                                <p className="text-amber-50 text-sm lg:text-base leading-relaxed">
                                    Execute your strategy more effectively and efficiently with advanced tools.
                                </p>
                            </div>
                        </div>

                        {/* Card 3 */}
                        <div className="bg-white/[0.03] backdrop-blur-sm border border-white/10 rounded-3xl p-6 lg:p-8 flex items-start gap-5 hover:bg-white/[0.06] hover:border-white/20 transition-all duration-300 cursor-pointer group hover:-translate-y-1">
                            <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center flex-shrink-0 text-[#262D33] shadow-md group-hover:scale-110 transition-transform duration-300">
                                <span className="text-2xl">🎓</span>
                            </div>
                            <div>
                                <h3 className="text-2xl font-bold mb-2 font-serif text-white group-hover:text-qt-goldBright transition-colors">Guidance</h3>
                                <p className="text-gray-400 text-sm lg:text-base leading-relaxed">
                                    Accelerate your growth as an investor with the help of our learning sessions.
                                </p>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </section>
    );
}
