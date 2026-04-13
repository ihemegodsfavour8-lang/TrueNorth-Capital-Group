import Link from "next/link";

export default function AboutPage() {
    return (
        <section className="marketing-page-shell min-h-screen bg-gradient-to-b from-qt-bg via-qt-matte to-qt-darker text-white">
            <div className="container mx-auto px-4 lg:px-8 max-w-[1200px] py-16 lg:py-24">

                <div className="marketing-hero mb-10">
                    <Link
                        href="/"
                        className="text-xs uppercase tracking-[0.2em] text-qt-gold hover:text-white transition"
                    >
                        ← Back to Home
                    </Link>
                </div>

                <div className="marketing-hero max-w-4xl">
                    <div className="text-qt-gold text-xs tracking-[0.25em] font-bold uppercase mb-6">
                        About TrueNorth Capital Group
                    </div>

                    <h1 className="font-serif text-4xl lg:text-6xl leading-[1.05] font-bold mb-8">
                        Built for disciplined investors seeking clarity, structure, and long-term capital growth
                    </h1>

                    <p className="text-lg text-neutral-400 leading-relaxed mb-6">
                        TrueNorth Capital Group is designed for investors who value a structured and transparent 
                        investment experience. Our platform brings portfolio oversight, reporting clarity, 
                        and secure client access into one unified environment.
                    </p>

                    <p className="text-lg text-neutral-400 leading-relaxed mb-6">
                        Rather than focusing on short-term noise, our approach emphasizes discipline, operational 
                        clarity, and long-term perspective. Every component of the platform is built to support 
                        investors who want a more organized and professional way to manage capital.
                    </p>

                    <p className="text-lg text-neutral-400 leading-relaxed mb-12">
                        From onboarding through ongoing account visibility, the experience is designed to remain 
                        structured, secure, and easy to follow — while maintaining a premium private client feel.
                    </p>
                </div>

                <div className="premium-stagger mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">

                    <Link href="/about/private-client-experience" className="card-premium">
                        <h3>Private client experience</h3>
                        <p>Refined account experience designed for serious investors.</p>
                    </Link>

                    <Link href="/about/transparent-reporting" className="card-premium">
                        <h3>Transparent reporting</h3>
                        <p>Clear portfolio visibility and structured reporting.</p>
                    </Link>

                    <Link href="/about/secure-access" className="card-premium">
                        <h3>Secure access</h3>
                        <p>Protected environment for account activity.</p>
                    </Link>

                    <Link href="/about/disciplined-approach" className="card-premium">
                        <h3>Disciplined approach</h3>
                        <p>Structured investment philosophy and oversight.</p>
                    </Link>

                    <Link href="/about/operational-clarity" className="card-premium">
                        <h3>Operational clarity</h3>
                        <p>Clear workflows for deposits and account actions.</p>
                    </Link>

                    <Link href="/about/long-term-focus" className="card-premium">
                        <h3>Long-term focus</h3>
                        <p>Designed around durable capital growth.</p>
                    </Link>

                </div>

            </div>
        </section>
    );
}