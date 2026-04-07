"use client";

import { Icons } from "@/components/ui/icons";
import Link from "next/link";
import { APP_NAME } from "@/lib/branding";

export default function ZeroCommissionSection() {
    return (
        <section className="bg-qt-dark py-16 sm:py-24 lg:py-36 w-full relative overflow-hidden">
            <div className="container mx-auto px-4 lg:px-8 max-w-7xl relative z-10">
                <div className="flex flex-col lg:flex-row gap-10 sm:gap-16 lg:gap-24 items-center">

                    <div className="flex-1 max-w-2xl lg:pr-8">
                        <h2 className="font-serif text-3xl sm:text-4xl lg:text-[52px] leading-[1.1] font-bold text-white mb-8 tracking-tight">
                            Commission-free trading, so more capital stays in your account.
                        </h2>
                        <p className="text-lg sm:text-xl text-neutral-400 mb-10 leading-relaxed font-light">
                            Lower overheads. Proven, innovative technology. So we&apos;re able to cut the unnecessary fees and pass the savings on to you.
                        </p>
                        <Link
                            href="#"
                            className="inline-flex items-center text-qt-gold font-bold hover:text-qt-goldBright transition-colors group text-lg"
                        >
                            See our pricing
                            <span className="ml-2 group-hover:translate-x-1.5 transition-transform duration-300">›</span>
                        </Link>
                    </div>

                    <div className="flex-1 w-full lg:max-w-xl">
                        <div className="bg-qt-darker rounded-3xl p-6 shadow-soft border border-white/10 relative group transition-all duration-300 hover:shadow-glow hover:-translate-y-1 sm:p-10 lg:p-14">
                            <div className="absolute top-0 right-8 w-24 h-1 bg-gradient-to-r from-qt-gold to-qt-goldBright rounded-b-md" />

                            <h3 className="text-2xl sm:text-3xl font-serif text-white mb-10 tracking-tight font-semibold">
                                No commissions
                            </h3>

                            <ul className="space-y-7">
                                {[
                                    "Trade stocks and ETFs commission-free",
                                    "Competitive options pricing",
                                    "No annual RRSP or TFSA account fees",
                                    `Switch to ${APP_NAME} with no transfer fee`,
                                ].map((item, i) => (
                                    <li key={i} className="flex items-start gap-5">
                                        <div className="w-7 h-7 rounded-full bg-qt-gold/10 flex items-center justify-center flex-shrink-0 mt-0.5 group-hover:bg-qt-gold/20 transition-colors">
                                            <Icons.check className="w-4 h-4 text-qt-gold stroke-[3]" />
                                        </div>
                                        <span className="text-neutral-300 text-lg font-medium leading-relaxed">{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
}
