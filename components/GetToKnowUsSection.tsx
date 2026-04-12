"use client";

import Link from "next/link";

const TRUST_ITEMS = [
    {
        label: "Private client experience",
        href: "/about/private-client-experience",
    },
    {
        label: "Transparent reporting",
        href: "/about/transparent-reporting",
    },
    {
        label: "Secure access",
        href: "/about/secure-access",
    },
    {
        label: "Disciplined approach",
        href: "/about/disciplined-approach",
    },
    {
        label: "Operational clarity",
        href: "/about/operational-clarity",
    },
    {
        label: "Long-term focus",
        href: "/about/long-term-focus",
    },
];

export default function GetToKnowUsSection() {
    return (
        <section className="bg-qt-dark w-full">
            <div className="container mx-auto px-4 lg:px-8 max-w-[1200px] py-12 sm:py-16 text-center border-b border-white/10">
                <p className="text-lg sm:text-xl lg:text-2xl text-neutral-300 mb-10 sm:mb-12">
                    Built with institutional-grade security and operational standards.
                </p>

                <div className="flex flex-col md:flex-row items-center justify-between mt-8 max-w-4xl mx-auto gap-6">
                    <h3 className="text-sm font-bold tracking-[0.2em] uppercase text-white mb-6 md:mb-0 text-center md:text-left">
                        Private client standards with secure account architecture
                    </h3>

                    <div className="flex flex-col sm:flex-row items-center gap-6 sm:gap-8 border-l-0 md:border-l border-white/20 md:pl-8">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded shrink-0 flex items-center justify-center border-2 border-qt-gold text-qt-gold font-bold text-sm">
                                <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                                    <path d="M12 2L2 22h20L12 2zm0 4l6.5 13h-13L12 6z" />
                                </svg>
                            </div>
                            <div className="text-xs text-left text-neutral-400 leading-tight">
                                <span className="font-bold text-white block text-sm">Secure Infrastructure</span>
                                Private client
                                <br />
                                experience
                            </div>
                        </div>

                        <div className="flex flex-col items-center">
                            <div className="font-serif font-bold text-2xl tracking-widest text-white">TRUST</div>
                            <div className="text-[10px] tracking-widest font-bold text-neutral-500 mt-1">
                                STANDARDS
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 lg:px-8 max-w-[1200px] py-12">
                <div className="bg-[#111] border border-white/5 text-white rounded-md flex flex-col-reverse lg:flex-row shadow-glow overflow-hidden">
                    <div className="w-full lg:w-1/2 p-6 sm:p-10 lg:p-16">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-8 gap-x-8">
                            {TRUST_ITEMS.map((item) => (
                                <Link
                                    key={item.label}
                                    href={item.href}
                                    className="flex items-center gap-4 group"
                                >
                                    <div className="w-10 h-10 rounded-full bg-qt-gold/10 border border-qt-gold/30 flex items-center justify-center">
                                        <svg
                                            className="w-5 h-5 text-qt-gold"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                            strokeWidth="2"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                d="M5 13l4 4L19 7"
                                            />
                                        </svg>
                                    </div>

                                    <span className="text-sm font-semibold tracking-wide text-white group-hover:text-qt-gold transition-colors">
                                        {item.label}
                                    </span>
                                </Link>
                            ))}
                        </div>
                    </div>

                    <div className="w-full lg:w-1/2 p-6 sm:p-10 lg:p-16 flex flex-col justify-center border-b lg:border-b-0 lg:border-l border-white/10">
                        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
                            Get to know us
                        </h2>
                        <div className="text-qt-gold font-bold tracking-widest text-xs lg:text-sm uppercase mb-6">
                            Discover who we are and what we stand for
                        </div>
                        <p className="text-neutral-400 text-lg leading-relaxed mb-8">
                            TrueNorth Capital Group is built for investors seeking a disciplined and
                            structured approach to long-term capital growth. Our platform combines
                            professional portfolio oversight, secure client access, and transparent
                            account visibility designed for serious investors.
                        </p>
                        <Link
                            href="/about"
                            className="text-qt-goldBright font-bold tracking-widest text-xs uppercase hover:underline flex items-center gap-1"
                        >
                            Keep Reading <span className="text-lg leading-none">&rsaquo;</span>
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}