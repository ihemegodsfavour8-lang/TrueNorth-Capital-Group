import Link from "next/link";
import { APP_NAME } from "@/lib/branding";

export default function PrivateInvestmentsPage() {
    return (
        <main className="min-h-screen bg-qt-dark text-white">
            <section className="border-b border-white/10">
                <div className="container mx-auto max-w-[1200px] px-4 py-20 lg:px-8 lg:py-28">
                    <div className="mb-4 text-xs font-bold uppercase tracking-[0.25em] text-qt-gold">
                        Private Investments
                    </div>
                    <h1 className="max-w-4xl font-serif text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
                        Access private investment opportunities with a disciplined, long-term approach.
                    </h1>
                    <p className="mt-6 max-w-3xl text-lg leading-relaxed text-neutral-300">
                        {APP_NAME} provides access to private investment opportunities designed for
                        investors seeking structured portfolio construction, selective opportunity
                        access, and a more strategic path to capital growth beyond traditional public markets.
                    </p>
                </div>
            </section>

            <section>
                <div className="container mx-auto grid max-w-[1200px] gap-10 px-4 py-16 lg:grid-cols-3 lg:px-8 lg:py-20">
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-8">
                        <h2 className="mb-4 font-serif text-2xl font-bold">Selective access</h2>
                        <p className="text-neutral-300 leading-relaxed">
                            Our private investment approach is centered on selectivity, quality, and
                            disciplined review rather than volume. Opportunities are evaluated with
                            a focus on structure, risk awareness, and long-term alignment.
                        </p>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-white/5 p-8">
                        <h2 className="mb-4 font-serif text-2xl font-bold">Portfolio fit</h2>
                        <p className="text-neutral-300 leading-relaxed">
                            Private investments should support overall portfolio objectives. We focus
                            on how each allocation may contribute to diversification, capital efficiency,
                            and long-term positioning within a broader strategy.
                        </p>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-white/5 p-8">
                        <h2 className="mb-4 font-serif text-2xl font-bold">Professional oversight</h2>
                        <p className="text-neutral-300 leading-relaxed">
                            Investors benefit from a structured process, professional monitoring,
                            and clear communication designed to keep the private investment experience
                            disciplined and operationally clear.
                        </p>
                    </div>
                </div>
            </section>

            <section className="border-t border-white/10">
                <div className="container mx-auto max-w-[1200px] px-4 py-16 lg:px-8">
                    <div className="max-w-4xl rounded-3xl border border-white/10 bg-[#111] p-8 lg:p-12">
                        <h2 className="font-serif text-3xl font-bold">Built for serious investors</h2>
                        <p className="mt-5 text-neutral-300 leading-relaxed">
                            Private investments are best approached with patience, discipline, and
                            portfolio context. Our platform is designed to help investors access
                            opportunities with greater clarity, transparent communication, and a
                            framework that supports long-term decision-making.
                        </p>

                        <div className="mt-8 flex flex-wrap gap-4">
                            <Link href="/signup" className="btn-primary">
                                Open an account
                            </Link>
                            <Link href="/managed-portfolios" className="btn-secondary">
                                Explore managed portfolios
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}