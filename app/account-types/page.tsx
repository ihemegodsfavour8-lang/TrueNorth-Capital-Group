import Link from "next/link";
import { APP_NAME } from "@/lib/branding";

export default function AccountTypesPage() {
    return (
        <main className="min-h-screen bg-qt-dark text-white">
            <section className="border-b border-white/10">
                <div className="container mx-auto max-w-[1200px] px-4 py-20 lg:px-8 lg:py-28">
                    <div className="mb-4 text-xs font-bold uppercase tracking-[0.25em] text-qt-gold">
                        Account Types
                    </div>
                    <h1 className="max-w-4xl font-serif text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
                        Choose an account structure that matches your investment goals and client experience.
                    </h1>
                    <p className="mt-6 max-w-3xl text-lg leading-relaxed text-neutral-300">
                        {APP_NAME} supports a more structured onboarding experience for investors
                        seeking professional access, transparent account visibility, and long-term portfolio positioning.
                    </p>
                </div>
            </section>

            <section>
                <div className="container mx-auto grid max-w-[1200px] gap-8 px-4 py-16 lg:grid-cols-3 lg:px-8 lg:py-20">
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-8">
                        <h2 className="mb-4 font-serif text-2xl font-bold">Individual accounts</h2>
                        <p className="text-neutral-300 leading-relaxed">
                            Designed for investors seeking direct personal account access, portfolio
                            visibility, and a streamlined private client experience.
                        </p>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-white/5 p-8">
                        <h2 className="mb-4 font-serif text-2xl font-bold">Joint structures</h2>
                        <p className="text-neutral-300 leading-relaxed">
                            Suitable for clients who want a shared account framework while maintaining
                            a professional and clearly structured investment environment.
                        </p>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-white/5 p-8">
                        <h2 className="mb-4 font-serif text-2xl font-bold">Strategic access</h2>
                        <p className="text-neutral-300 leading-relaxed">
                            Account types can be aligned with broader investment goals, reporting needs,
                            and the level of platform access best suited to the client experience.
                        </p>
                    </div>
                </div>
            </section>

            <section className="border-t border-white/10">
                <div className="container mx-auto max-w-[1200px] px-4 py-16 lg:px-8">
                    <div className="max-w-4xl rounded-3xl border border-white/10 bg-[#111] p-8 lg:p-12">
                        <h2 className="font-serif text-3xl font-bold">Account opening with greater clarity</h2>
                        <p className="mt-5 text-neutral-300 leading-relaxed">
                            We aim to make the account opening process more transparent, organized,
                            and aligned with the expectations of serious investors seeking a premium-grade platform.
                        </p>

                        <div className="mt-8 flex flex-wrap gap-4">
                            <Link href="/signup" className="btn-primary">
                                Open an account
                            </Link>
                            <Link href="/learning" className="btn-secondary">
                                Learn more
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}