import Link from "next/link";
import { APP_NAME } from "@/lib/branding";

export default function PlatformPage() {
    return (
        <section className="min-h-screen bg-gradient-to-b from-qt-bg via-qt-matte to-qt-darker text-white">
            <div className="container mx-auto max-w-[1200px] px-4 py-20 lg:px-8 lg:py-28">

                <div className="mb-16 max-w-4xl">
                    <div className="text-xs font-bold uppercase tracking-[0.25em] text-qt-gold mb-4">
                        Professional Grade
                    </div>

                    <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
                        Premium client benefits built for disciplined investors
                    </h1>

                    <p className="text-lg text-neutral-400 leading-relaxed max-w-3xl">
                        {APP_NAME} provides structured access to professionally managed portfolios, 
                        private investment opportunities, and institutional-grade strategies designed 
                        for long-term capital growth.
                    </p>
                </div>

                <div className="grid md:grid-cols-3 gap-8">

                    <div className="bg-[#111] border border-white/10 p-8 rounded-xl hover:border-qt-gold/40 transition">
                        <h3 className="font-serif text-2xl font-bold mb-4">
                            Private Access
                        </h3>

                        <p className="text-neutral-400 leading-relaxed">
                            Gain access to curated investment opportunities beyond traditional public 
                            markets. Our private client environment is designed to provide structured 
                            entry into select strategies aligned with long-term objectives.
                        </p>
                    </div>

                    <div className="bg-gradient-to-br from-qt-gold/10 to-transparent border border-qt-gold/30 p-8 rounded-xl shadow-glow">
                        <h3 className="font-serif text-2xl font-bold mb-4 text-qt-gold">
                            Portfolio Management
                        </h3>

                        <p className="text-neutral-300 leading-relaxed">
                            Professionally managed portfolios designed with a focus on capital 
                            preservation, disciplined allocation, and long-term performance. 
                            Clients benefit from structured oversight and transparent reporting.
                        </p>
                    </div>

                    <div className="bg-[#111] border border-white/10 p-8 rounded-xl hover:border-qt-gold/40 transition">
                        <h3 className="font-serif text-2xl font-bold mb-4">
                            Institutional Strategies
                        </h3>

                        <p className="text-neutral-400 leading-relaxed">
                            Benefit from structured investment approaches typically associated 
                            with institutional investors. Our platform emphasizes discipline, 
                            risk awareness, and long-term capital planning.
                        </p>
                    </div>

                </div>

                <div className="mt-20 text-center">
                    <Link
                        href="/signup"
                        className="inline-flex items-center justify-center px-8 py-4 bg-qt-gold text-black font-bold tracking-widest uppercase rounded-lg hover:bg-qt-goldBright transition"
                    >
                        Get Started
                    </Link>
                </div>

            </div>
        </section>
    );
}