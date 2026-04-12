import Link from "next/link";
import { APP_NAME } from "@/lib/branding";

export default function PortfolioManagementPage() {
    return (
        <section className="min-h-screen bg-gradient-to-b from-qt-bg via-qt-matte to-qt-darker text-white">
            <div className="container mx-auto max-w-[1200px] px-4 py-20 lg:px-8 lg:py-28">

                <div className="max-w-4xl mb-16">
                    <div className="text-xs font-bold uppercase tracking-[0.25em] text-qt-gold mb-4">
                        Portfolio Management
                    </div>

                    <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
                        Professionally managed portfolios built for long-term growth
                    </h1>

                    <p className="text-lg text-neutral-400 leading-relaxed">
                        {APP_NAME} provides structured portfolio management designed to 
                        balance capital preservation, disciplined growth, and long-term 
                        investment objectives through institutional-grade oversight.
                    </p>
                </div>

                <div className="grid md:grid-cols-3 gap-8 mb-20">

                    <div className="bg-[#111] border border-white/10 p-8 rounded-xl">
                        <h3 className="font-serif text-xl font-bold mb-4">
                            Diversified Allocation
                        </h3>
                        <p className="text-neutral-400 leading-relaxed">
                            Portfolios are structured across multiple asset classes 
                            to reduce concentration risk and support long-term stability.
                        </p>
                    </div>

                    <div className="bg-[#111] border border-white/10 p-8 rounded-xl">
                        <h3 className="font-serif text-xl font-bold mb-4">
                            Risk Management
                        </h3>
                        <p className="text-neutral-400 leading-relaxed">
                            Disciplined portfolio construction with a focus on downside 
                            awareness, volatility control, and capital preservation.
                        </p>
                    </div>

                    <div className="bg-[#111] border border-white/10 p-8 rounded-xl">
                        <h3 className="font-serif text-xl font-bold mb-4">
                            Long-Term Discipline
                        </h3>
                        <p className="text-neutral-400 leading-relaxed">
                            Investment decisions emphasize consistency, structured 
                            execution, and long-term capital growth objectives.
                        </p>
                    </div>

                </div>

                <div className="bg-[#111] border border-white/10 rounded-xl p-10 mb-16">
                    <h2 className="font-serif text-3xl font-bold mb-6">
                        What clients can expect
                    </h2>

                    <div className="grid md:grid-cols-2 gap-6 text-neutral-400">
                        <p>• Professionally structured portfolio allocation</p>
                        <p>• Institutional-grade investment approach</p>
                        <p>• Transparent performance visibility</p>
                        <p>• Long-term capital growth focus</p>
                        <p>• Risk-aware portfolio construction</p>
                        <p>• Secure client dashboard access</p>
                    </div>
                </div>

                <div className="text-center">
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