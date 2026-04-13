import Link from "next/link";
import { APP_NAME } from "@/lib/branding";

export default function ManagedPortfoliosPage() {
    return (
        <main className="min-h-screen bg-qt-dark text-white">
            <section className="border-b border-white/10">
                <div className="container mx-auto max-w-[1200px] px-4 py-20 lg:px-8 lg:py-28">
                    <div className="mb-4 text-xs font-bold uppercase tracking-[0.25em] text-qt-gold">
                        Managed Portfolios
                    </div>
                    <h1 className="max-w-4xl font-serif text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
                        Professionally managed portfolios designed for long-term growth and disciplined risk control.
                    </h1>
                    <p className="mt-6 max-w-3xl text-lg leading-relaxed text-neutral-300">
                        {APP_NAME} offers managed portfolio solutions for investors seeking a more
                        structured investment experience, with professional oversight, transparent
                        reporting, and a long-term focus on portfolio stability and growth.
                    </p>
                </div>
            </section>

            <section>
                <div className="container mx-auto grid max-w-[1200px] gap-10 px-4 py-16 lg:grid-cols-2 lg:px-8 lg:py-20">
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-8">
                        <h2 className="mb-4 font-serif text-2xl font-bold">Disciplined allocation</h2>
                        <p className="text-neutral-300 leading-relaxed">
                            Portfolio construction is guided by allocation discipline, strategic balance,
                            and long-term investment objectives rather than reactive decision-making.
                        </p>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-white/5 p-8">
                        <h2 className="mb-4 font-serif text-2xl font-bold">Ongoing oversight</h2>
                        <p className="text-neutral-300 leading-relaxed">
                            Managed portfolios benefit from active review, performance monitoring, and
                            a structured approach to maintaining alignment with portfolio goals.
                        </p>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-white/5 p-8">
                        <h2 className="mb-4 font-serif text-2xl font-bold">Transparent visibility</h2>
                        <p className="text-neutral-300 leading-relaxed">
                            Clients can monitor portfolio activity, performance updates, and account
                            progress through a private dashboard built for clarity and control.
                        </p>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-white/5 p-8">
                        <h2 className="mb-4 font-serif text-2xl font-bold">Long-term orientation</h2>
                        <p className="text-neutral-300 leading-relaxed">
                            Our managed portfolio philosophy is built around patient capital,
                            disciplined execution, and the importance of long-term investment positioning.
                        </p>
                    </div>
                </div>
            </section>

            <section className="border-t border-white/10">
                <div className="container mx-auto max-w-[1200px] px-4 py-16 lg:px-8">
                    <div className="max-w-4xl rounded-3xl border border-white/10 bg-[#111] p-8 lg:p-12">
                        <h2 className="font-serif text-3xl font-bold">A more structured investment experience</h2>
                        <p className="mt-5 text-neutral-300 leading-relaxed">
                            Managed portfolios are designed for investors who value professional
                            portfolio oversight, operational clarity, and a disciplined framework
                            for long-term capital management.
                        </p>

                        <div className="mt-8 flex flex-wrap gap-4">
                            <Link href="/signup" className="btn-primary">
                                Open an account
                            </Link>
                            <Link href="/premium-access" className="btn-secondary">
                                View premium access
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}