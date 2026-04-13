export default function ContactPage() {
    return (
        <section className="marketing-page-shell min-h-screen bg-gradient-to-b from-qt-bg via-qt-matte to-qt-darker text-white">
            <div className="container mx-auto max-w-[1100px] px-4 py-16 lg:px-8 lg:py-24">

                <div className="premium-panel overflow-hidden rounded-2xl border border-white/10 bg-[#111]/85 shadow-glow">
                    
                    <div className="marketing-hero border-b border-white/10 px-6 py-10 sm:px-10 lg:px-14 lg:py-14">
                        <div className="mb-5 text-xs font-bold uppercase tracking-[0.25em] text-qt-gold">
                            Contact
                        </div>

                        <h1 className="max-w-4xl font-serif text-4xl font-bold leading-[1.05] text-white sm:text-5xl lg:text-6xl">
                            Get in touch with the TrueNorth Capital Group team
                        </h1>

                        <p className="mt-6 max-w-3xl text-lg leading-relaxed text-neutral-300 sm:text-xl">
                            For account-related questions, onboarding support, or general inquiries,
                            contact our support team directly.
                        </p>
                    </div>

                    <div className="premium-stagger space-y-10 px-6 py-10 sm:px-10 lg:px-14 lg:py-14">

                        <div className="premium-surface rounded-xl border border-white/10 bg-white/[0.02] p-6 sm:p-8">
                            <h2 className="mb-4 text-xl font-semibold text-white sm:text-2xl">
                                Support Email
                            </h2>

                            <p className="text-neutral-400 mb-4">
                                For general inquiries, onboarding assistance, and account-related
                                questions, please contact our support team:
                            </p>

                            <a
                                href="mailto:support@truenorthcapitalgroup.ca"
                                className="premium-cta-link inline-flex items-center gap-3 rounded-xl border border-qt-gold/30 bg-qt-gold/10 px-5 py-4 font-semibold text-qt-gold hover:bg-qt-gold/20"
                            >
                                support@truenorthcapitalgroup.ca
                            </a>

                            <p className="text-neutral-500 mt-4">
                                Please include your name and the nature of your request so our team
                                can review and respond appropriately.
                            </p>
                        </div>

                        <div className="premium-surface rounded-xl border border-white/10 bg-white/[0.02] p-6 sm:p-8">
                            <h2 className="mb-4 text-xl font-semibold text-white sm:text-2xl">
                                Response Expectations
                            </h2>

                            <p className="text-neutral-400">
                                Response timing can vary depending on request type and operational
                                review requirements. We aim to provide communication that is clear,
                                structured, and professional.
                            </p>
                        </div>

                        <div className="premium-surface rounded-xl border border-white/10 bg-white/[0.02] p-6 sm:p-8">
                            <h2 className="mb-4 text-xl font-semibold text-white sm:text-2xl">
                                Security Reminder
                            </h2>

                            <p className="text-neutral-400">
                                For your protection, avoid sharing unnecessary sensitive information
                                through unsecured channels. Only provide details required for your
                                request.
                            </p>
                        </div>

                    </div>
                </div>

            </div>
        </section>
    );
}