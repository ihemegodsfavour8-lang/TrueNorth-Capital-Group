"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function FractionalSharesSection() {
    return (
        <section className="w-full flex flex-col lg:flex-row bg-qt-darker border-y border-white/5 relative overflow-hidden">
            <div className="absolute top-1/2 left-1/4 w-96 h-96 bg-qt-gold/10 rounded-full blur-[120px] -translate-y-1/2 pointer-events-none" />

            <div className="flex-1 px-6 py-16 sm:px-8 sm:py-24 lg:py-36 lg:pl-[10%] lg:pr-20 flex flex-col justify-center relative z-10">
                <div className="inline-block px-4 py-1.5 rounded-full bg-qt-gold/10 border border-qt-gold/20 text-sm font-semibold tracking-wider text-qt-goldBright mb-8 w-fit">
                    PRIVATE ACCESS
                </div>
                <h2 className="text-white font-serif text-4xl sm:text-[44px] lg:text-[60px] leading-[1.05] font-bold mb-8 tracking-tight drop-shadow-sm">
                    Professionally managed portfolios<br /> for long-term growth
                </h2>
                <p className="text-neutral-400 text-lg lg:text-[22px] mb-12 max-w-lg leading-relaxed font-light">
                    ' Access diversified portfolios and institutional-grade investment strategies designed to balance growth, discipline, and risk management.
                </p>
                <div>
                    <Link href="/portfolio-management">
                        <Button>Learn More</Button>
                    </Link>
                </div>
            </div>

            <div className="flex-1 relative min-h-[280px] sm:min-h-[400px] lg:min-h-full">
                <div className="absolute inset-0 bg-gradient-to-l from-transparent to-qt-darker z-10 lg:w-32 hidden lg:block" />
                <div
                    className="absolute inset-0 bg-cover bg-left lg:bg-center bg-no-repeat"
                    style={{
                        backgroundImage: "url('https://res.cloudinary.com/dnui1xjb4/image/upload/v1775976651/6B30D2A7-6682-4FB1-9651-39C3846CBD6B_scmb7r.png')",
                    }}
                >
                    <div className="absolute inset-0 bg-gradient-to-t from-qt-darker via-qt-darker/60 to-qt-darker/20" />
                </div>
            </div>
        </section>
    );
}
