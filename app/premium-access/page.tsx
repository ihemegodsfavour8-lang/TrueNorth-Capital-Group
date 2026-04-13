import Link from "next/link";
import { APP_NAME } from "@/lib/branding";

export default function PremiumAccessPage() {
    return (
        <main className="min-h-screen bg-qt-dark text-white">
            <section className="border-b border-white/10">
                <div className="container mx-auto max-w-[1200px] px-4 py-20 lg:px-8 lg:py-28">
                    <div className="mb-4 text-xs font-bold uppercase tracking-[0.25em] text-qt-gold">
                        Premium Access
                    </div>
                    <h1 className="max-w-4xl font-serif text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
                        Explore premium client benefits with private access, strategic visibility, and a higher standard of experience.
                    </h1>
                    <p className="mt-6 max-w-3xl text-lg leading-relaxed text-neutral-300">
                        {APP_NAME} is designed to deliver a premium-grade client experience centered
                        on operational clarity, secure account access, and structured long-term investing.
                    </p>
                </div>
            </section>

            <section>
                <div className="container mx-auto grid max-w-[1200px] gap-8 px-4 py-16 lg:grid-cols-3 lg:px-8 lg:py-20">
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-8">
                        <h2 className="mb-4 font-serif text-2xl font-bold">Private access</h2>
                        <p className="text-neutral-300 leading-relaxed">
                            Access opportunities, portfolio tools, and account information through
                            a private client environment built for a more elevated experience.
                        </p>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-white/5 p-8">
                        <h2 className="mb-4 font-serif text-2xl font-bold">Structured reporting</h2>
                        <p className="text-neutral-300 leading-relaxed">
                            Premium access includes clearer reporting visibility, better account
                            organization, and a more seamless view of investment activity.
                        </p>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-white/5 p-8">
                        <h2 className="mb-4 font-serif text-2xl font-bold">Client experience</h2>
                        <p className="text-neutral-300 leading-relaxed">
                            We emphasize service quality, interface clarity, and a support experience
                            designed for investors who value responsiveness and professionalism.
                        </p>
                    </div>
                </div>
            </section>

            <section className="border-t border-white/10">
                <div className="container mx-auto max-w-[1200px] px-4 py-16 lg:px-8">
                    <div className="max-w-4xl rounded-3xl border border-white/10 bg-[#111] p-8 lg:p-12">
                        <h2 className="font-serif text-3xl font-bold">Premium by design</h2>
                        <p className="mt-5 text-neutral-300 leading-relaxed">
                            Premium access is not only about appearance. It is about a more refined
                            account experience, better visibility, and a platform designed to support
                            serious investors with greater confidence and control.
                        </p>

                        <div className="mt-8 flex flex-wrap gap-4">
                            <Link href="/signup" className="btn-primary">
                                Open an account
                            </Link>
                            <Link href="/account-types" className="btn-secondary">
                                Compare account types
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}