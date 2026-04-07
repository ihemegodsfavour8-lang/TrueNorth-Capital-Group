"use client";

import { Button } from "@/components/ui/button";

export default function SecuritiesLendingSection() {
    return (
        <section className="bg-[#111] border-t border-white/5 text-white py-16 lg:py-24 w-full overflow-hidden">
            <div className="container mx-auto px-4 lg:px-8 max-w-[1400px]">
                <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-0">

                    <div className="w-full lg:w-[55%] relative flex justify-center lg:justify-end lg:pr-12 mb-12 lg:mb-0">
                        <div className="absolute inset-0 z-0 opacity-20 pointer-events-none flex items-center justify-center">
                            <svg viewBox="0 0 1000 300" className="w-full max-w-[800px] h-auto stroke-qt-gold" fill="none" strokeWidth="4">
                                <path d="M0,200 Q100,220 150,150 T300,180 T400,100 T500,140 T650,50 T800,100 T1000,20" />
                            </svg>
                        </div>

                        <div className="relative z-10 w-full max-w-[500px]">
                            <div className="bg-[#050505] rounded-t-xl p-4 flex items-center justify-between border-b border-white/10">
                                <h3 className="font-bold text-lg">Securities lending</h3>
                                <div className="bg-qt-gold/20 w-12 h-6 rounded-full flex items-center p-1 relative">
                                    <div className="bg-qt-gold w-4 h-4 rounded-full absolute right-1"></div>
                                    <svg className="w-4 h-4 text-black absolute right-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                                </div>
                            </div>

                            <div className="bg-[#050505]/90 p-4 border-b border-white/10">
                                <div className="text-gray-400 text-sm mb-4">Securities on loan</div>

                                <div className="grid grid-cols-[2rem_minmax(0,1fr)_minmax(0,1fr)_3rem] gap-2 text-xs text-gray-500 mb-2 font-bold px-2 sm:grid-cols-[2rem_minmax(0,1fr)_minmax(0,1fr)_3rem_5rem_5rem]">
                                    <div className="w-8"></div>
                                    <div>Symbol</div>
                                    <div>Description</div>
                                    <div className="text-right">Qty</div>
                                    <div className="hidden text-right sm:block">Collateral</div>
                                    <div className="hidden text-right leading-tight sm:block">Collateral<br />currency</div>
                                </div>

                                <div className="space-y-3">
                                    <div className="grid grid-cols-[2rem_minmax(0,1fr)_minmax(0,1fr)_3rem] items-center gap-2 text-xs px-2 py-1 bg-white/5 rounded sm:grid-cols-[2rem_minmax(0,1fr)_minmax(0,1fr)_3rem_5rem_5rem]">
                                        <div className="w-8">
                                            <div className="w-4 h-4 bg-qt-gold rounded flex items-center justify-center">
                                                <svg className="w-3 h-3 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                                            </div>
                                        </div>
                                        <div className="font-bold">AAPL</div>
                                        <div className="text-gray-400">APPLE...</div>
                                        <div className="text-right"><div className="w-6 h-1.5 bg-gray-500 rounded-full inline-block"></div></div>
                                        <div className="hidden text-right sm:block"><div className="w-8 h-1.5 bg-gray-500 rounded-full inline-block"></div></div>
                                        <div className="hidden text-right sm:block"><div className="w-4 h-1.5 bg-gray-500 rounded-full inline-block"></div></div>
                                    </div>

                                    <div className="grid grid-cols-[2rem_minmax(0,1fr)_minmax(0,1fr)_3rem] items-center gap-2 text-xs px-2 py-1 sm:grid-cols-[2rem_minmax(0,1fr)_minmax(0,1fr)_3rem_5rem_5rem]">
                                        <div className="w-8">
                                            <div className="w-4 h-4 bg-qt-gold rounded flex items-center justify-center">
                                                <svg className="w-3 h-3 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                                            </div>
                                        </div>
                                        <div className="font-bold">AMZN</div>
                                        <div className="text-gray-400">AMAZ...</div>
                                        <div className="text-right"><div className="w-6 h-1.5 bg-gray-500 rounded-full inline-block"></div></div>
                                        <div className="hidden text-right sm:block"><div className="w-8 h-1.5 bg-gray-500 rounded-full inline-block"></div></div>
                                        <div className="hidden text-right sm:block"><div className="w-4 h-1.5 bg-gray-500 rounded-full inline-block"></div></div>
                                    </div>

                                    <div className="grid grid-cols-[2rem_minmax(0,1fr)_minmax(0,1fr)_3rem] items-center gap-2 text-xs px-2 py-1 bg-white/5 rounded sm:grid-cols-[2rem_minmax(0,1fr)_minmax(0,1fr)_3rem_5rem_5rem]">
                                        <div className="w-8">
                                            <div className="w-4 h-4 bg-qt-gold rounded flex items-center justify-center">
                                                <svg className="w-3 h-3 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                                            </div>
                                        </div>
                                        <div className="font-bold">BRK.B</div>
                                        <div className="text-gray-400">BERKS...</div>
                                        <div className="text-right"><div className="w-6 h-1.5 bg-gray-500 rounded-full inline-block"></div></div>
                                        <div className="hidden text-right sm:block"><div className="w-8 h-1.5 bg-gray-500 rounded-full inline-block"></div></div>
                                        <div className="hidden text-right sm:block"><div className="w-4 h-1.5 bg-gray-500 rounded-full inline-block"></div></div>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-[#050505] rounded-b-xl p-6 text-center shadow-lg">
                                <div className="text-gray-400 mb-2">Interest earned this month</div>
                                <div className="text-3xl sm:text-4xl lg:text-5xl font-bold text-qt-gold">Projected</div>
                            </div>

                        </div>
                    </div>

                    <div className="w-full lg:w-[45%] lg:pl-12 text-center lg:text-left">
                        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight mb-6">
                            Securities<br />Lending<br />Program
                        </h2>
                        <p className="text-lg lg:text-xl text-neutral-400 mb-8 max-w-md mx-auto lg:mx-0">
                            Earn passive income while maintaining full ownership of your stocks and ETFs.
                        </p>
                        <Button className="w-full sm:w-auto">
                            Learn More
                        </Button>
                    </div>

                </div>
            </div>
        </section>
    );
}
