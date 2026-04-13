import Link from "next/link";

type AboutContentPageProps = {
    title: string;
    eyebrow: string;
    intro: string;
    body: string[];
};

export default function AboutContentPage({
    title,
    eyebrow,
    intro,
    body,
}: AboutContentPageProps) {
    return (
        <section className="marketing-page-shell min-h-screen bg-gradient-to-b from-qt-bg via-qt-matte to-qt-darker text-white">
            <div className="container mx-auto px-4 lg:px-8 max-w-[1100px] py-16 lg:py-24">
                <div className="marketing-hero mb-10">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-qt-gold hover:text-white transition-colors"
                    >
                        <span className="text-lg leading-none">&lsaquo;</span>
                        Back to Home
                    </Link>
                </div>

                <div className="premium-panel overflow-hidden rounded-xl border border-white/10 bg-[#111]/90 shadow-glow">
                    <div className="border-b border-white/10 px-6 py-10 sm:px-10 lg:px-14 lg:py-14">
                        <div className="text-qt-gold font-bold tracking-[0.2em] text-xs sm:text-sm uppercase mb-5">
                            {eyebrow}
                        </div>
                        <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl leading-[1.05] font-bold text-white max-w-4xl">
                            {title}
                        </h1>
                        <p className="mt-6 max-w-3xl text-lg sm:text-xl leading-relaxed text-neutral-300">
                            {intro}
                        </p>
                    </div>

                    <div className="px-6 py-10 sm:px-10 lg:px-14 lg:py-14">
                        <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_0.8fr] gap-10 lg:gap-14">
                            <div className="space-y-6">
                                {body.map((paragraph, index) => (
                                    <p
                                        key={index}
                                        className="text-base sm:text-lg leading-relaxed text-neutral-400"
                                    >
                                        {paragraph}
                                    </p>
                                ))}
                            </div>

                            <div className="premium-stagger space-y-6">
                                <div className="premium-surface rounded-lg border border-white/10 bg-white/[0.03] p-6">
                                    <div className="text-[10px] font-bold tracking-[0.2em] uppercase text-qt-gold mb-3">
                                        Why it matters
                                    </div>
                                    <p className="text-sm leading-relaxed text-neutral-400">
                                        This page reflects the standards behind the TrueNorth Capital
                                        Group client experience: clarity, structure, and a long-term
                                        investment mindset.
                                    </p>
                                </div>

                                <div className="premium-surface rounded-lg border border-white/10 bg-white/[0.03] p-6">
                                    <div className="text-[10px] font-bold tracking-[0.2em] uppercase text-qt-gold mb-3">
                                        Investor focus
                                    </div>
                                    <p className="text-sm leading-relaxed text-neutral-400">
                                        Built for investors who value professional oversight, secure
                                        account access, and clear operational visibility.
                                    </p>
                                </div>

                                <div className="pt-2">
                                    <Link
                                        href="/"
                                        className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-qt-gold hover:text-white transition-colors"
                                    >
                                        Return to homepage
                                        <span className="text-lg leading-none">&rsaquo;</span>
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}