"use client";

import { Button } from "@/components/ui/button";

export default function SecuritiesLendingSection() {
    return (
        <section className="bg-[#111] border-t border-white/5 text-white py-16 lg:py-24 w-full overflow-hidden">
            <div className="container mx-auto px-4 lg:px-8 max-w-[1400px]">
                <div className="flex flex-col lg:flex-row items-center">

                    {/* Left Side: Mock UI Graphic */}
                    <div className="w-full lg:w-[55%] relative flex justify-center lg:justify-end lg:pr-12 mb-12 lg:mb-0">
                        {/* Background gold graph line */}
                        <div className="absolute inset-0 z-0 opacity-20 pointer-events-none flex items-center justify-center">
                            <svg viewBox="0 0 1000 300" className="w-full max-w-[800px] h-auto stroke-qt-gold" fill="none" strokeWidth="4">
                                <path d="M0,200 Q100,220 150,150 T300,180 T400,100 T500,140 T650,50 T800,100 T1000,20" />
                            </svg>
                        </div>

                        {/* Mock Dashboard Window */}
                        <div className="relative z-10 w-full max-w-[500px]">
                            {/* Header */}
                            <div className="bg-[#050505] rounded-t-xl p-4 flex items-center justify-between border-b border-white/10">
                                <h3 className="font-bold text-lg">Securities lending</h3>
                                <div className="bg-qt-gold/20 w-12 h-6 rounded-full flex items-center p-1 relative">
                                    <div className="bg-qt-gold w-4 h-4 rounded-full absolute right-1"></div>
                                    <svg className="w-4 h-4 text-black absolute right-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                                </div>
                            </div>

                            {/* Table Body */}
                            <div className="bg-[#050505]/90 p-4 border-b border-white/10">
                                <div className="text-gray-400 text-sm mb-4">Securities on loan</div>

                                {/* Table Header */}
                                <div className="flex text-xs text-gray-500 mb-2 font-bold px-2">
                                    <div className="w-8"></div>
                                    <div className="flex-1">Symbol</div>
                                    <div className="flex-1">Description</div>
                                    <div className="w-12 text-right">Qty</div>
                                    <div className="w-20 text-right">Collateral</div>
                                    <div className="w-20 text-right leading-tight">Collateral<br />currency</div>
                                </div>

                                {/* Rows */}
                                <div className="space-y-3">
                                    {/* Row 1 */}
                                    <div className="flex items-center text-xs px-2 py-1 bg-white/5 rounded">
                                        <div className="w-8">
                                            <div className="w-4 h-4 bg-qt-gold rounded flex items-center justify-center">
                                                <svg className="w-3 h-3 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                                            </div>
                                        </div>
                                        <div className="flex-1 font-bold">AAPL</div>
                                        <div className="flex-1 text-gray-400">APPLE...</div>
                                        <div className="w-12 text-right"><div className="w-6 h-1.5 bg-gray-500 rounded-full inline-block"></div></div>
                                        <div className="w-20 text-right"><div className="w-8 h-1.5 bg-gray-500 rounded-full inline-block"></div></div>
                                        <div className="w-20 text-right"><div className="w-4 h-1.5 bg-gray-500 rounded-full inline-block"></div></div>
                                    </div>

                                    {/* Row 2 */}
                                    <div className="flex items-center text-xs px-2 py-1">
                                        <div className="w-8">
                                            <div className="w-4 h-4 bg-qt-gold rounded flex items-center justify-center">
                                                <svg className="w-3 h-3 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                                            </div>
                                        </div>
                                        <div className="flex-1 font-bold">AMZN</div>
                                        <div className="flex-1 text-gray-400">AMAZ...</div>
                                        <div className="w-12 text-right"><div className="w-6 h-1.5 bg-gray-500 rounded-full inline-block"></div></div>
                                        <div className="w-20 text-right"><div className="w-8 h-1.5 bg-gray-500 rounded-full inline-block"></div></div>
                                        <div className="w-20 text-right"><div className="w-4 h-1.5 bg-gray-500 rounded-full inline-block"></div></div>
                                    </div>

                                    {/* Row 3 */}
                                    <div className="flex items-center text-xs px-2 py-1 bg-white/5 rounded">
                                        <div className="w-8">
                                            <div className="w-4 h-4 bg-qt-gold rounded flex items-center justify-center">
                                                <svg className="w-3 h-3 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                                            </div>
                                        </div>
                                        <div className="flex-1 font-bold">BRK.B</div>
                                        <div className="flex-1 text-gray-400">BERKS...</div>
                                        <div className="w-12 text-right"><div className="w-6 h-1.5 bg-gray-500 rounded-full inline-block"></div></div>
                                        <div className="w-20 text-right"><div className="w-8 h-1.5 bg-gray-500 rounded-full inline-block"></div></div>
                                        <div className="w-20 text-right"><div className="w-4 h-1.5 bg-gray-500 rounded-full inline-block"></div></div>
                                    </div>
                                </div>
                            </div>

                            {/* Footer / Interest */}
                            <div className="bg-[#050505] rounded-b-xl p-6 text-center shadow-lg">
                                <div className="text-gray-400 mb-2">Interest earned this month</div>
                                <div className="text-4xl lg:text-5xl font-bold text-qt-gold">$32.10</div>
                            </div>

                        </div>
                    </div>

                    {/* Right Side: Text Content */}
                    <div className="w-full lg:w-[45%] lg:pl-12 text-center lg:text-left">
                        <h2 className="font-serif text-4xl lg:text-5xl font-bold leading-tight mb-6">
                            Securities<br />Lending<br />Program
                        </h2>
                        <p className="text-lg lg:text-xl text-neutral-400 mb-8 max-w-md mx-auto lg:mx-0">
                            Earn passive income while maintaining full ownership of your stocks and ETFs.
                        </p>
                        <Button className="font-bold py-6 px-8 text-sm tracking-wider uppercase bg-qt-gold hover:bg-qt-goldBright text-black rounded-md shadow-glow transition-all duration-300">
                            Learn More
                        </Button>
                    </div>

                </div>
            </div>
        </section>
    );
}
