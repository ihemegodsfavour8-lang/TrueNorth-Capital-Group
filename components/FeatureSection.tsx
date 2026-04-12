"use client";

import { Icons } from "@/components/ui/icons";
import Link from "next/link";
import { APP_NAME } from "@/lib/branding";

const FEATURES = [
    "Discretionary portfolio management",
    "Institutional-grade investment strategies",
    "Alternative investment opportunities",
    "Capital preservation focused allocations",
    "Transparent performance reporting",
    "Dedicated portfolio oversight",
    "Multi-asset diversification",
    "Secure and seamless funding",
];

export default function FeatureSection() {
    return (
        <section className="bg-gradient-to-b from-qt-dark to-qt-darker py-16 sm:py-24 lg:py-36 w-full relative overflow-hidden">
            <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-qt-gold/5 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 pointer-events-none" />

            <div className="container relative z-10 mx-auto px-4 lg:px-8 max-w-7xl">
                <div className="flex flex-col lg:flex-row gap-10 sm:gap-16 lg:gap-24 items-center">

                    <div className="flex-1 max-w-2xl lg:pr-8">
                        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl leading-[1.15] text-white font-bold mb-8 tracking-tight">
                            Why {APP_NAME} is built for serious investors
                        </h2>
                        <p className="text-lg sm:text-xl text-neutral-400 mb-10 leading-relaxed font-light">
                            A structured investment approach combining diversification, risk management, and institutional-grade portfolio construction.
                        </p>
                        <Link
                            href="/signup"
                            className="inline-flex items-center text-qt-gold font-bold hover:text-qt-goldBright transition-colors group text-lg"
                        >
                            Start your journey here
                            <span className="ml-2 group-hover:translate-x-1.5 transition-transform duration-300">›</span>
                        </Link>
                    </div>

                    <div className="flex-1 w-full lg:max-w-xl">
                        <div className="bg-black/50 backdrop-blur-lg rounded-3xl p-6 shadow-soft border border-white/5 relative sm:p-8 lg:p-10">
                            <div className="absolute top-0 left-8 w-16 h-1 bg-qt-gold rounded-b-md" />
                            <ul className="space-y-6">
                                {FEATURES.map((feature, idx) => (
                                    <li key={idx} className="flex items-start gap-4 group cursor-default">
                                        <div className="w-6 h-6 rounded-full bg-qt-gold/10 flex items-center justify-center flex-shrink-0 mt-0.5 group-hover:bg-qt-gold/20 transition-colors">
                                            <Icons.check className="w-4 h-4 text-qt-gold" />
                                        </div>
                                        <span className="text-lg text-neutral-300 font-medium group-hover:text-white transition-colors">{feature}</span>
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
