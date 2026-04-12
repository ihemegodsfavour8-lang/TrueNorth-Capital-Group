"use client";

import { Icons } from "@/components/ui/icons";
import { useRef, useState } from "react";
import { APP_NAME } from "@/lib/branding";

const TRUST_SLIDES = [
    {
        eyebrow: "Secure Access",
        title: "Private client dashboard",
        body: `Access your portfolio, funding activity, requests, and account updates from one secure environment designed for clarity and control.`,
    },
    {
        eyebrow: "Transparent Reporting",
        title: "Clear visibility into account activity",
        body: "Track portfolio updates, capital movements, and account history through a structured interface built to keep important information easy to follow.",
    },
    {
        eyebrow: "Managed Experience",
        title: "Built for long-term investors",
        body: "A streamlined client experience designed around disciplined portfolio management, secure account access, and consistent long-term oversight.",
    },
    {
        eyebrow: "Operational Confidence",
        title: "Requests and updates in one place",
        body: "Monitor deposits, withdrawals, and account actions without unnecessary back-and-forth, with a dashboard built to keep every update organized.",
    },
    {
        eyebrow: "Professional Oversight",
        title: "Institutional-grade client experience",
        body: `Designed to complement ${APP_NAME}'s investment approach with secure access, structured reporting, and a premium investor-facing experience across desktop and mobile.`,
    },
];

export default function TestimonialSection() {
    const scrollRef = useRef<HTMLDivElement>(null);
    const [activeIndex, setActiveIndex] = useState(0);

    const scrollSlides = (direction: "prev" | "next") => {
        const track = scrollRef.current;
        if (!track) return;
        const card = track.querySelector<HTMLElement>("[data-trust-card]");
        const scrollAmount = card ? card.offsetWidth + 24 : 420;
        track.scrollBy({
            left: direction === "next" ? scrollAmount : -scrollAmount,
            behavior: "smooth",
        });
    };

    const handleScroll = () => {
        const track = scrollRef.current;
        const card = track?.querySelector<HTMLElement>("[data-trust-card]");
        if (!track || !card) return;
        const nextIndex = Math.round(track.scrollLeft / (card.offsetWidth + 24));
        setActiveIndex(Math.min(TRUST_SLIDES.length - 1, Math.max(0, nextIndex)));
    };

    return (
        <section className="w-full bg-qt-darker py-16 lg:py-32">
            <div className="container mx-auto px-4 lg:px-8 max-w-[1400px]">
                <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
                    <div className="flex-[0.8] w-full max-w-xl">
                        <h2 className="font-serif text-3xl sm:text-[40px] lg:text-[48px] leading-[1.1] font-bold text-white mb-8">
                            Private dashboard
                            <br />
                            built for clarity
                            <br />
                            and control
                        </h2>
                        <p className="text-lg lg:text-xl text-neutral-400">
                            Monitor performance, track activity, and manage your investments in one secure place.
                        </p>
                    </div>

                    <div className="flex-[1.2] w-full relative">
                        <div
                            ref={scrollRef}
                            onScroll={handleScroll}
                            className="flex touch-pan-x snap-x snap-mandatory gap-6 overflow-x-auto overscroll-x-contain scroll-smooth pb-6 pr-10 [scrollbar-color:#C6A75E_rgba(255,255,255,0.08)] [scrollbar-width:thin]"
                            aria-label="Trust highlights"
                        >
                            {TRUST_SLIDES.map((slide) => (
                                <article
                                    key={slide.title}
                                    data-trust-card
                                    className="min-w-[min(86vw,480px)] snap-center"
                                >
                                    <div className="relative flex min-h-[340px] flex-col border border-white/10 bg-[#111] p-6 text-white shadow-glow transition-all duration-300 hover:-translate-y-1 hover:border-qt-gold/35 sm:p-10 lg:p-12">
                                        <div className="mb-8 flex items-center gap-4">
                                            <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full border border-qt-gold/25 bg-qt-gold/10 text-qt-gold">
                                                <Icons.shield className="h-6 w-6" />
                                            </div>
                                            <div className="text-sm font-bold uppercase tracking-widest text-qt-gold">
                                                {slide.eyebrow}
                                            </div>
                                        </div>

                                        <h3 className="font-serif text-2xl leading-tight text-white sm:text-3xl">
                                            {slide.title}
                                        </h3>

                                        <p className="mt-6 text-lg leading-relaxed text-gray-300 lg:text-xl">
                                            {slide.body}
                                        </p>

                                        <div className="mt-auto pt-8">
                                            <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-500">
                                                <Icons.lock className="h-4 w-4" />
                                                Private Client Experience
                                            </div>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>

                        <div className="mt-6 flex items-center justify-between gap-4">
                            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-neutral-500">
                                Swipe or scroll
                            </p>

                            <div className="flex items-center gap-3">
                                <button
                                    type="button"
                                    className="btn-icon rounded-full"
                                    aria-label="Previous slide"
                                    onClick={() => scrollSlides("prev")}
                                >
                                    <Icons.chevronDown className="h-5 w-5 rotate-90 stroke-[3]" />
                                </button>

                                <button
                                    type="button"
                                    className="btn-icon rounded-full bg-qt-gold text-black hover:bg-qt-goldBright hover:text-black"
                                    aria-label="Next slide"
                                    onClick={() => scrollSlides("next")}
                                >
                                    <Icons.chevronDown className="h-5 w-5 -rotate-90 stroke-[3]" />
                                </button>
                            </div>
                        </div>

                        <div className="mt-6 flex justify-center gap-3 lg:justify-start">
                            {TRUST_SLIDES.map((slide, index) => (
                                <button
                                    key={slide.title}
                                    type="button"
                                    aria-label={`Show slide ${index + 1}`}
                                    className={`h-2.5 rounded-full transition-all ${
                                        index === activeIndex
                                            ? "w-8 bg-qt-gold"
                                            : "w-2.5 bg-white/20 hover:bg-white/40"
                                    }`}
                                    onClick={() => {
                                        const track = scrollRef.current;
                                        const card =
                                            track?.querySelectorAll<HTMLElement>("[data-trust-card]")[index];
                                        setActiveIndex(index);
                                        card?.scrollIntoView({
                                            behavior: "smooth",
                                            block: "nearest",
                                            inline: "center",
                                        });
                                    }}
                                />
                            ))}
                        </div>

                        <div className="pointer-events-none absolute right-0 top-0 bottom-20 hidden w-28 bg-gradient-to-l from-qt-darker to-transparent lg:block" />
                    </div>
                </div>
            </div>
        </section>
    );
}