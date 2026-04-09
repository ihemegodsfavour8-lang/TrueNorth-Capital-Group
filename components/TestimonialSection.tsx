"use client";

import { Icons } from "@/components/ui/icons";
import Image from "next/image";
import { useRef, useState } from "react";
import { APP_NAME } from "@/lib/branding";

const TESTIMONIALS = [
    {
        name: "Pascal C.",
        image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=256&auto=format&fit=crop",
        quote: "The platform gives me institutional-level discipline with a private dashboard that still feels direct and clear to use.",
    },
    {
        name: "Linda M.",
        image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=256&auto=format&fit=crop",
        quote: "I can follow my account, requests, and portfolio updates without waiting for back-and-forth emails.",
    },
    {
        name: "Marcus A.",
        image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=256&auto=format&fit=crop",
        quote: "The reporting feels clean, secure, and easy to understand across desktop and mobile.",
    },
    {
        name: "Rina S.",
        image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&auto=format&fit=crop",
        quote: "Having funding, withdrawals, and updates in one place makes the account experience feel organized.",
    },
    {
        name: "David K.",
        image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=256&auto=format&fit=crop",
        quote: "The dashboard gives me a clear picture of what has changed without making the interface complicated.",
    },
];

export default function TestimonialSection() {
    const scrollRef = useRef<HTMLDivElement>(null);
    const [activeIndex, setActiveIndex] = useState(0);

    const scrollTestimonials = (direction: "prev" | "next") => {
        const track = scrollRef.current;
        if (!track) return;
        const card = track.querySelector<HTMLElement>("[data-testimonial-card]");
        const scrollAmount = card ? card.offsetWidth + 24 : 420;
        track.scrollBy({ left: direction === "next" ? scrollAmount : -scrollAmount, behavior: "smooth" });
    };

    const handleScroll = () => {
        const track = scrollRef.current;
        const card = track?.querySelector<HTMLElement>("[data-testimonial-card]");
        if (!track || !card) return;
        const nextIndex = Math.round(track.scrollLeft / (card.offsetWidth + 24));
        setActiveIndex(Math.min(TESTIMONIALS.length - 1, Math.max(0, nextIndex)));
    };

    return (
        <section className="w-full bg-qt-darker py-16 lg:py-32">
            <div className="container mx-auto px-4 lg:px-8 max-w-[1400px]">
                <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20">

                    <div className="flex-[0.8] w-full max-w-xl">
                        <h2 className="font-serif text-3xl sm:text-[40px] lg:text-[48px] leading-[1.1] font-bold text-white mb-8">
                            Invest with<br />
                            a private dashboard<br />
                            built for clarity<br />
                            and control
                        </h2>
                        <p className="text-lg lg:text-xl text-neutral-400">
                            See why clients trust {APP_NAME}.
                        </p>
                    </div>

                    <div className="flex-[1.2] w-full relative">
                        <div
                            ref={scrollRef}
                            onScroll={handleScroll}
                            className="flex touch-pan-x snap-x snap-mandatory gap-6 overflow-x-auto overscroll-x-contain scroll-smooth pb-6 pr-10 [scrollbar-color:#C6A75E_rgba(255,255,255,0.08)] [scrollbar-width:thin]"
                            aria-label="Client testimonials"
                        >
                            {TESTIMONIALS.map((testimonial) => (
                                <article
                                    key={testimonial.name}
                                    data-testimonial-card
                                    className="min-w-[min(86vw,480px)] snap-center"
                                >
                                    <div className="relative flex min-h-[340px] flex-col border border-white/10 bg-[#111] p-6 text-white shadow-glow transition-all duration-300 hover:-translate-y-1 hover:border-qt-gold/35 sm:p-10 lg:p-12">
                                        <div className="mb-8 flex items-center gap-6">
                                            <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-full bg-gray-600">
                                                <Image
                                                    src={testimonial.image}
                                                    alt={testimonial.name}
                                                    width={64}
                                                    height={64}
                                                    unoptimized
                                                    className="h-full w-full object-cover"
                                                />
                                            </div>
                                            <div className="text-sm font-bold uppercase tracking-widest text-qt-gold">
                                                {testimonial.name}
                                            </div>
                                        </div>
                                        <p className="text-lg italic leading-relaxed text-gray-300 lg:text-xl">
                                            &quot;{testimonial.quote}&quot;
                                        </p>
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
                                    aria-label="Previous testimonial"
                                    onClick={() => scrollTestimonials("prev")}
                                >
                                    <Icons.chevronDown className="h-5 w-5 rotate-90 stroke-[3]" />
                                </button>
                                <button
                                    type="button"
                                    className="btn-icon rounded-full bg-qt-gold text-black hover:bg-qt-goldBright hover:text-black"
                                    aria-label="Next testimonial"
                                    onClick={() => scrollTestimonials("next")}
                                >
                                    <Icons.chevronDown className="h-5 w-5 -rotate-90 stroke-[3]" />
                                </button>
                            </div>
                        </div>

                        <div className="mt-6 flex justify-center gap-3 lg:justify-start">
                            {TESTIMONIALS.map((testimonial, index) => (
                                <button
                                    key={testimonial.name}
                                    type="button"
                                    aria-label={`Show testimonial ${index + 1}`}
                                    className={`h-2.5 rounded-full transition-all ${index === activeIndex ? "w-8 bg-qt-gold" : "w-2.5 bg-white/20 hover:bg-white/40"}`}
                                    onClick={() => {
                                        const track = scrollRef.current;
                                        const card = track?.querySelectorAll<HTMLElement>("[data-testimonial-card]")[index];
                                        setActiveIndex(index);
                                        card?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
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
