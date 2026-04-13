import Link from "next/link";
import { APP_NAME } from "@/lib/branding";

export default function IncomeStrategiesPage() {
    return (
        <section className="marketing-page-shell min-h-screen bg-gradient-to-b from-qt-bg via-qt-matte to-qt-darker text-white">
            <div className="container mx-auto max-w-[1200px] px-4 py-20 lg:px-8 lg:py-28">
                <div className="marketing-hero mb-16 max-w-4xl">
                    <div className="text-xs font-bold uppercase tracking-[0.25em] text-qt-gold mb-4">
                        Income-Focused Strategies
                    </div>

                    <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
                        Income-focused investment strategies built for stability and long-term discipline
                    </h1>

                    <p className="text-lg text-neutral-400 leading-relaxed">
                        {APP_NAME} offers structured income-oriented portfolio approaches designed
                        to support cash flow, diversification, and long-term capital discipline.
                        These strategies are intended for investors seeking a more balanced approach
                        between income generation, capital preservation, and measured growth.
                    </p>
                </div>

                <div className="premium-stagger mb-20 grid gap-8 md:grid-cols-2">
                    <div className="premium-surface rounded-xl border border-white/10 bg-[#111] p-8">
                        <h2 className="font-serif text-2xl font-bold mb-6">
                            Strategy Components
                        </h2>

                        <div className="space-y-5 text-neutral-400">
                            <div>
                                <h3 className="text-white font-semibold mb-1">Dividend Income</h3>
                                <p>
                                    Allocations designed to emphasize cash-generating holdings that
                                    can support a steadier income profile over time.
                                </p>
                            </div>

                            <div>
                                <h3 className="text-white font-semibold mb-1">Fixed Income</h3>
                                <p>
                                    Exposure intended to provide added stability, income support, and
                                    a more disciplined balance within the broader portfolio structure.
                                </p>
                            </div>

                            <div>
                                <h3 className="text-white font-semibold mb-1">Alternative Yield</h3>
                                <p>
                                    Select allocations focused on enhancing diversification while
                                    supporting the portfolio’s overall income objective.
                                </p>
                            </div>

                            <div>
                                <h3 className="text-white font-semibold mb-1">Growth Allocation</h3>
                                <p>
                                    A measured growth component designed to preserve long-term upside
                                    while maintaining the strategy’s income-oriented foundation.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="premium-surface rounded-xl border border-qt-gold/30 bg-gradient-to-br from-qt-gold/10 to-transparent p-8 shadow-glow">
                        <h2 className="font-serif text-2xl font-bold text-qt-gold mb-6">
                            Portfolio Objectives
                        </h2>

                        <div className="space-y-5 text-neutral-300">
                            <div>
                                <h3 className="font-semibold text-white mb-1">Cash Flow Support</h3>
                                <p>
                                    Income-focused allocations are structured to emphasize more
                                    consistent cash-generating characteristics where appropriate.
                                </p>
                            </div>

                            <div>
                                <h3 className="font-semibold text-white mb-1">Stability</h3>
                                <p>
                                    The overall strategy seeks to support a more stable profile
                                    through disciplined allocation and risk-aware construction.
                                </p>
                            </div>

                            <div>
                                <h3 className="font-semibold text-white mb-1">Diversification</h3>
                                <p>
                                    Multiple income-related components may be used to reduce
                                    concentration and strengthen portfolio balance.
                                </p>
                            </div>

                            <div>
                                <h3 className="font-semibold text-white mb-1">Long-Term Perspective</h3>
                                <p>
                                    Income strategies are designed to fit within a broader long-term
                                    framework rather than short-term performance chasing.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="premium-panel mb-16 rounded-xl border border-white/10 bg-[#111] p-8 lg:p-10">
                    <h2 className="font-serif text-3xl font-bold mb-6">
                        Who this approach may suit
                    </h2>

                    <div className="grid md:grid-cols-2 gap-6 text-neutral-400">
                        <p>
                            Investors seeking a more structured balance between income generation and
                            long-term growth.
                        </p>
                        <p>
                            Clients who value disciplined portfolio design, transparency, and a more
                            stable investment framework.
                        </p>
                        <p>
                            Portfolios where income visibility and diversification are important
                            considerations.
                        </p>
                        <p>
                            Long-term investors who want professional oversight without sacrificing
                            clarity and account visibility.
                        </p>
                    </div>
                </div>

                <div className="text-center">
                    <Link
                        href="/signup"
                        className="premium-cta-link inline-flex items-center justify-center rounded-lg bg-qt-gold px-8 py-4 font-bold uppercase tracking-widest text-black hover:bg-qt-goldBright"
                    >
                        Get Started
                    </Link>
                </div>
            </div>
        </section>
    );
}