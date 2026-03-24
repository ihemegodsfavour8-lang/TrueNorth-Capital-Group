"use client";

import Link from "next/link";
import { Icons } from "@/components/ui/icons";

export default function GetToKnowUsSection() {
    return (
        <section className="bg-qt-dark w-full">
            {/* Top Security Header */}
            <div className="container mx-auto px-4 lg:px-8 max-w-[1200px] py-16 text-center border-b border-white/10">
                <p className="text-xl lg:text-2xl text-neutral-300 mb-12">
                    We go above and beyond to protect your account with an additional $10 million in private insurance.
                </p>

                <div className="flex flex-col md:flex-row items-center justify-between mt-8 max-w-4xl mx-auto">
                    <h3 className="text-sm font-bold tracking-[0.2em] uppercase text-white mb-6 md:mb-0 text-center md:text-left">
                        Regulated By CIRO and CIPF member
                    </h3>

                    <div className="flex items-center gap-8 border-l-0 md:border-l border-white/20 md:pl-8">
                        {/* CIRO */}
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded shrink-0 flex items-center justify-center border-2 border-qt-gold text-qt-gold font-bold text-sm" title="CIRO Logo Placeholder">
                                <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6"><path d="M12 2L2 22h20L12 2zm0 4l6.5 13h-13L12 6z" /></svg>
                            </div>
                            <div className="text-xs text-left text-neutral-400 leading-tight">
                                <span className="font-bold text-white block text-sm">Regulated by CIRO</span>
                                Canadian Investment<br />Regulatory Organization
                            </div>
                        </div>

                        {/* CIPF */}
                        <div className="flex flex-col items-center">
                            <div className="font-serif font-bold text-3xl tracking-widest text-white">CIPF</div>
                            <div className="text-[10px] tracking-widest font-bold text-neutral-500 mt-1">MEMBER</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Dark Content Block */}
            <div className="container mx-auto px-4 lg:px-8 max-w-[1200px] py-12">
                <div className="bg-[#111] border border-white/5 text-white rounded-md flex flex-col-reverse lg:flex-row shadow-glow overflow-hidden">

                    {/* Left Side: Grid of Links */}
                    <div className="w-full lg:w-1/2 p-10 lg:p-16 grid grid-cols-3 gap-y-12 gap-x-6">

                        {/* Block 1 */}
                        <Link href="#" className="flex flex-col items-center text-center group">
                            <div className="h-16 flex items-center justify-center mb-4">
                                <svg className="w-12 h-12 text-qt-gold p-1" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L2 22h20L12 2zm0 6l4.5 9h-9L12 8z" /></svg>
                            </div>
                            <span className="text-[11px] font-bold tracking-widest uppercase text-white group-hover:text-qt-gold transition-colors flex items-center gap-1">
                                About Questrade <span className="text-lg leading-none">&rsaquo;</span>
                            </span>
                        </Link>

                        {/* Block 2 */}
                        <Link href="#" className="flex flex-col items-center text-center group">
                            <div className="h-16 flex items-center justify-center mb-4">
                                <svg className="w-12 h-12 text-qt-gold p-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 6V4a1 1 0 011-1h16a1 1 0 011 1v2m-1 0H4m16 0A2.25 2.25 0 0122.25 8.25v2.818c0 .28-.112.546-.31.745l-4.44 4.439a2.25 2.25 0 01-3.181 0l-4.44-4.44a1.053 1.053 0 01-.31-.745V8.25A2.25 2.25 0 0111.819 6h8.362zM9.75 6H3A2.25 2.25 0 00.75 8.25v2.818c0 .28.112.546.31.745l4.44 4.439a2.25 2.25 0 003.181 0l4.44-4.44a1.053 1.053 0 00.31-.745V8.25A2.25 2.25 0 0011.181 6H9.75zM12 20.25V18m0 0v-2.25M12 18h2.25M12 18H9.75"></path></svg>
                            </div>
                            <span className="text-[11px] font-bold tracking-widest uppercase text-white group-hover:text-qt-gold transition-colors flex items-center gap-1">
                                See Our Values <span className="text-lg leading-none">&rsaquo;</span>
                            </span>
                        </Link>

                        {/* Block 3 */}
                        <Link href="#" className="flex flex-col items-center text-center group">
                            <div className="h-16 flex items-center justify-center mb-4 relative">
                                <svg className="w-12 h-12 text-qt-gold p-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
                                <div className="absolute inset-0 flex items-center justify-center"><div className="bg-black w-4 h-4 rounded-sm"></div></div>
                            </div>
                            <span className="text-[11px] font-bold tracking-widest uppercase text-white group-hover:text-qt-gold transition-colors flex items-center gap-1">
                                Stay Protected <span className="text-lg leading-none">&rsaquo;</span>
                            </span>
                        </Link>

                        {/* Block 4 */}
                        <Link href="#" className="flex flex-col items-center text-center group">
                            <div className="h-16 flex items-center justify-center mb-4">
                                <svg className="w-12 h-12 text-qt-gold p-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13l-3 3m0 0l-3-3m3 3V8m0 13a9 9 0 110-18 9 9 0 010 18z"></path></svg>
                            </div>
                            <span className="text-[11px] font-bold tracking-widest uppercase text-white group-hover:text-qt-gold transition-colors flex items-center gap-1">
                                Keeping Fees Low <span className="text-lg leading-none">&rsaquo;</span>
                            </span>
                        </Link>

                        {/* Block 5 */}
                        <Link href="#" className="flex flex-col items-center text-center group">
                            <div className="h-16 flex items-center justify-center mb-4">
                                <svg className="w-12 h-12 text-qt-gold p-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"></path></svg>
                            </div>
                            <span className="text-[11px] font-bold tracking-widest uppercase text-white group-hover:text-qt-gold transition-colors flex items-center gap-1 whitespace-nowrap">
                                See Our Offers <span className="text-lg leading-none">&rsaquo;</span>
                            </span>
                        </Link>

                        {/* Block 6 */}
                        <Link href="#" className="flex flex-col items-center text-center group">
                            <div className="h-16 flex items-center justify-center mb-4">
                                <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" /></svg>
                                <svg className="w-12 h-12 text-qt-gold -ml-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" /></svg>
                            </div>
                            <span className="text-[11px] font-bold tracking-widest uppercase text-white group-hover:text-qt-gold transition-colors flex items-center gap-1">
                                Join Our Team <span className="text-lg leading-none">&rsaquo;</span>
                            </span>
                        </Link>

                    </div>

                    {/* Right Side: Text Content */}
                    <div className="w-full lg:w-1/2 p-10 lg:p-16 flex flex-col justify-center border-b lg:border-b-0 lg:border-l border-white/10">
                        <h2 className="font-serif text-4xl lg:text-5xl font-bold mb-4">
                            Get to know us
                        </h2>
                        <div className="text-qt-gold font-bold tracking-widest text-xs lg:text-sm uppercase mb-6">
                            Discover who we are and what we stand for
                        </div>
                        <p className="text-neutral-400 text-lg leading-relaxed mb-8">
                            At Questrade, we&apos;re just like you: investors, dreamers and savers - people who are tired of the status quo. So we set out to give people what they really want: a better way to invest. A way to keep more of their money as they become more financially successful and secure.
                        </p>
                        <Link href="#" className="text-qt-goldBright font-bold tracking-widest text-xs uppercase hover:underline flex items-center gap-1">
                            Keep Reading <span className="text-lg leading-none">&rsaquo;</span>
                        </Link>
                    </div>

                </div>
            </div>
        </section>
    );
}
