import Link from "next/link";

const FAQ_ITEMS = [
    {
        question: "How long does onboarding and approval usually take?",
        answer:
            "Onboarding timelines can vary depending on the completeness of submitted information and any required account reviews. In most cases, clients can move through the process quickly once documentation and account details are provided correctly.",
    },
    {
        question: "What can I monitor from my private client dashboard?",
        answer:
            "Your dashboard is designed to provide visibility into portfolio performance, account activity, funding history, requests, and other important account updates in one secure environment.",
    },
    {
        question: "How does account funding work after approval?",
        answer:
            "Once your account is approved, funding instructions are made available through the platform. Clients can review the available funding method, submit their transfer, and monitor the status of the request from within their account environment.",
    },
    {
        question: "How are deposits and withdrawals handled?",
        answer:
            "Deposits and withdrawals are processed through structured account workflows designed to keep requests organized and visible. Status updates are reflected in the client dashboard so you can follow the progress of each request.",
    },
    {
        question: "How do I track portfolio updates and account activity?",
        answer:
            "Portfolio changes, account activity, and operational updates are displayed through the dashboard experience. This allows clients to follow important changes over time without relying on fragmented communication.",
    },
    {
        question: "What documents may be required during onboarding?",
        answer:
            "Depending on the account type and review process, clients may be asked to provide identification, residency information, and other supporting documentation required to complete onboarding and account verification.",
    },
    {
        question: "How is account access protected?",
        answer:
            "The platform is structured around secure access workflows designed to help protect sensitive account activity. Verification steps and controlled access measures are used to support a more secure client experience.",
    },
    {
        question: "Who is this platform designed for?",
        answer:
            "TrueNorth Capital Group is built for investors seeking a more structured, disciplined, and professional investment experience with an emphasis on long-term capital growth, transparency, and operational clarity.",
    },
];

export default function FAQPage() {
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

                <div className="marketing-hero mb-14 max-w-4xl">
                    <div className="text-qt-gold text-xs font-bold uppercase tracking-[0.25em] mb-5">
                        Investor FAQs
                    </div>

                    <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl leading-[1.05] font-bold text-white mb-6">
                        Answers to common investor questions
                    </h1>

                    <p className="text-lg sm:text-xl leading-relaxed text-neutral-300 max-w-3xl">
                        Important information about onboarding, account access, funding,
                        operational visibility, and the private client experience.
                    </p>
                </div>

                <div className="premium-panel overflow-hidden rounded-2xl border border-white/10 bg-[#111]/80 shadow-glow">
                    {FAQ_ITEMS.map((item, index) => (
                        <details
                            key={item.question}
                            className="group border-b border-white/10 last:border-b-0"
                        >
                            <summary className="list-none cursor-pointer px-6 py-6 sm:px-8 sm:py-7">
                                <div className="flex items-center justify-between gap-6">
                                    <h2 className="text-left text-lg sm:text-xl font-semibold text-white group-open:text-qt-gold transition-colors">
                                        {item.question}
                                    </h2>

                                    <div className="flex-shrink-0 h-9 w-9 rounded-full border border-white/10 bg-white/5 flex items-center justify-center group-open:border-qt-gold/30 group-open:bg-qt-gold/10 transition-colors">
                                        <span className="text-lg text-neutral-400 group-open:text-qt-gold transition-colors">
                                            +
                                        </span>
                                    </div>
                                </div>
                            </summary>

                            <div className="px-6 pb-6 sm:px-8 sm:pb-8">
                                <div className="max-w-3xl">
                                    <p className="text-base sm:text-lg leading-relaxed text-neutral-400">
                                        {item.answer}
                                    </p>
                                </div>
                            </div>
                        </details>
                    ))}
                </div>

                <div className="premium-stagger mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
                    <div className="premium-surface rounded-xl border border-white/10 bg-white/[0.03] p-6">
                        <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-qt-gold mb-3">
                            Private Client Experience
                        </div>
                        <p className="text-sm leading-relaxed text-neutral-400">
                            Structured for investors who value visibility, clarity, and a more
                            professional account environment.
                        </p>
                    </div>

                    <div className="premium-surface rounded-xl border border-white/10 bg-white/[0.03] p-6">
                        <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-qt-gold mb-3">
                            Transparent Access
                        </div>
                        <p className="text-sm leading-relaxed text-neutral-400">
                            Designed to make portfolio updates, requests, and account activity easier
                            to monitor from one place.
                        </p>
                    </div>

                    <div className="premium-surface rounded-xl border border-white/10 bg-white/[0.03] p-6">
                        <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-qt-gold mb-3">
                            Long-Term Focus
                        </div>
                        <p className="text-sm leading-relaxed text-neutral-400">
                            Built around a disciplined approach to capital management, operational
                            clarity, and long-term investor confidence.
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}