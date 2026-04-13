import Link from "next/link";

type LegalPageLayoutProps = {
    eyebrow: string;
    title: string;
    intro: string;
    sections: Array<{
        heading: string;
        body: string[];
    }>;
};

export default function LegalPageLayout({
    eyebrow,
    title,
    intro,
    sections,
}: LegalPageLayoutProps) {
    return (
        <section className="marketing-page-shell min-h-screen bg-gradient-to-b from-qt-bg via-qt-matte to-qt-darker text-white">
            <div className="container mx-auto max-w-[1100px] px-4 py-16 lg:px-8 lg:py-24">
                <div className="marketing-hero mb-10">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-qt-gold transition-colors hover:text-white"
                    >
                        <span className="text-lg leading-none">&lsaquo;</span>
                        Back to Home
                    </Link>
                </div>

                <div className="premium-panel overflow-hidden rounded-2xl border border-white/10 bg-[#111]/85 shadow-glow">
                    <div className="border-b border-white/10 px-6 py-10 sm:px-10 lg:px-14 lg:py-14">
                        <div className="mb-5 text-xs font-bold uppercase tracking-[0.25em] text-qt-gold">
                            {eyebrow}
                        </div>

                        <h1 className="max-w-4xl font-serif text-4xl font-bold leading-[1.05] text-white sm:text-5xl lg:text-6xl">
                            {title}
                        </h1>

                        <p className="mt-6 max-w-3xl text-lg leading-relaxed text-neutral-300 sm:text-xl">
                            {intro}
                        </p>
                    </div>

                    <div className="px-6 py-10 sm:px-10 lg:px-14 lg:py-14">
                        <div className="premium-stagger space-y-10">
                            {sections.map((section) => (
                                <div
                                    key={section.heading}
                                    className="premium-surface rounded-xl border border-white/10 bg-white/[0.02] p-6 sm:p-8"
                                >
                                    <h2 className="mb-4 text-xl font-semibold text-white sm:text-2xl">
                                        {section.heading}
                                    </h2>
                                    <div className="space-y-4">
                                        {section.body.map((paragraph, index) => (
                                            <p
                                                key={index}
                                                className="max-w-4xl text-base leading-relaxed text-neutral-400 sm:text-lg"
                                            >
                                                {paragraph}
                                            </p>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-14 border-t border-white/10 pt-8">
                            <p className="text-sm leading-relaxed text-neutral-500">
                                This page is provided for general informational purposes and is part
                                of the TrueNorth Capital Group client experience.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}