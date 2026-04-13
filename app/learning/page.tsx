import Link from "next/link";
import { APP_NAME } from "@/lib/branding";

export default function LearningPage() {
    return (
        <main className="min-h-screen bg-qt-dark text-white">
            <section className="border-b border-white/10">
                <div className="container mx-auto max-w-[1200px] px-4 py-20 lg:px-8 lg:py-28">
                    <div className="mb-4 text-xs font-bold uppercase tracking-[0.25em] text-qt-gold">
                        Learning
                    </div>
                    <h1 className="max-w-4xl font-serif text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
                        Explore investing concepts, portfolio ideas, and platform guidance with greater clarity.
                    </h1>
                    <p className="mt-6 max-w-3xl text-lg leading-relaxed text-neutral-300">
                        {APP_NAME} provides educational content designed to help investors better
                        understand long-term portfolio thinking, account structure, and the principles
                        behind a disciplined investing experience.
                    </p>
                </div>
            </section>

            <section>
                <div className="container mx-auto grid max-w-[1200px] gap-8 px-4 py-16 lg:grid-cols-3 lg:px-8 lg:py-20">
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-8">
                        <h2 className="mb-4 font-serif text-2xl font-bold">Portfolio education</h2>
                        <p className="text-neutral-300 leading-relaxed">
                            Learn the value of diversification, long-term planning, and strategic
                            portfolio structure in a clearer, more accessible format.
                        </p>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-white/5 p-8">
                        <h2 className="mb-4 font-serif text-2xl font-bold">Platform guidance</h2>
                        <p className="text-neutral-300 leading-relaxed">
                            Understand how to navigate the platform, review account activity, and
                            follow your investment experience with greater confidence.
                        </p>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-white/5 p-8">
                        <h2 className="mb-4 font-serif text-2xl font-bold">Long-term perspective</h2>
                        <p className="text-neutral-300 leading-relaxed">
                            Educational material is built around patience, discipline, and the practical
                            mindset required for long-term investing.
                        </p>
                    </div>
                </div>
            </section>

            <section className="border-t border-white/10">
                <div className="container mx-auto max-w-[1200px] px-4 py-16 lg:px-8">
                    <div className="max-w-4xl rounded-3xl border border-white/10 bg-[#111] p-8 lg:p-12">
                        <h2 className="font-serif text-3xl font-bold">Built to support informed decisions</h2>
                        <p className="mt-5 text-neutral-300 leading-relaxed">
                            Learning resources should help investors move with more clarity, not more noise.
                            Our education approach supports better understanding of portfolio structure,
                            client access, and long-term investment thinking.
                        </p>

                        <div className="mt-8 flex flex-wrap gap-4">
                            <Link href="/signup" className="btn-primary">
                                Open an account
                            </Link>
                            <Link href="/private-investments" className="btn-secondary">
                                Explore private investments
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}