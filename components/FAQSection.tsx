"use client";

import Link from "next/link";
import { useState } from "react";

const faqs = [
    {
        question: "How long does onboarding and approval usually take?",
        answer:
            "Onboarding timelines can vary depending on the completeness of submitted information and any required account review steps. In most cases, clients can move through the process quickly once documentation and account details are submitted correctly.",
    },
    {
        question: "What can I monitor from my private client dashboard?",
        answer:
            "Your dashboard is designed to provide visibility into portfolio performance, account activity, funding history, requests, and important account updates in one secure environment.",
    },
    {
        question: "How does account funding work after approval?",
        answer:
            "Once your account is approved, funding instructions are made available within the platform. You can review the available funding method, submit your transfer, and monitor request status directly from your account.",
    },
];

const disclaimerItems = [
    {
        title: "Disclaimers",
        content:
            "Information presented on this website is for general informational purposes only and does not constitute investment, legal, tax, or financial advice. Investment opportunities may not be suitable for all investors, and past performance is not indicative of future results.",
    },
    {
        title: "2026 Cashback on Qualifying Transfer Offer Terms and Conditions",
        content:
            "Any promotional transfer offer is subject to eligibility requirements, account approval, qualifying transfer conditions, and the specific terms published at the time of the offer. Additional restrictions, exclusions, timelines, and administrative review requirements may apply.",
    },
];

export default function FAQSection() {
    const [openIndex, setOpenIndex] = useState<number | null>(0);
    const [openDisclaimerIndex, setOpenDisclaimerIndex] = useState<number | null>(null);

    const toggleFaq = (index: number) => {
        setOpenIndex((current) => (current === index ? null : index));
    };

    const toggleDisclaimer = (index: number) => {
        setOpenDisclaimerIndex((current) => (current === index ? null : index));
    };

    return (
        <section className="bg-qt-dark w-full relative pb-20 border-t border-white/5">
            <div className="container mx-auto px-4 lg:px-8 max-w-[900px] text-center pt-20 lg:pt-32 pb-16">
                <div className="mb-4 text-qt-gold text-xs font-bold uppercase tracking-[0.25em]">
                    Investor FAQs
                </div>

                <h2 className="font-serif text-[32px] lg:text-[44px] font-bold text-white mb-4 tracking-tight">
                    Answers to common investor questions
                </h2>

                <p className="text-neutral-400 text-base lg:text-lg max-w-2xl mx-auto mb-12 lg:mb-16 leading-relaxed">
                    Important information about onboarding, account access, funding, and the
                    private client experience.
                </p>

                <div className="text-left flex flex-col items-center">
                    <div className="w-full max-w-[800px] bg-black/50 backdrop-blur-md rounded-3xl p-6 sm:p-8 lg:p-12 shadow-soft border border-white/5">
                        {faqs.map((faq, i) => {
                            const isOpen = openIndex === i;

                            return (
                                <div
                                    key={faq.question}
                                    className="border-b border-white/5 last:border-0 -mx-8 px-8 lg:-mx-12 lg:px-12 transition-colors hover:bg-white/5"
                                >
                                    <button
                                        type="button"
                                        onClick={() => toggleFaq(i)}
                                        className="w-full py-6 flex items-center justify-between gap-6 text-left group"
                                        aria-expanded={isOpen}
                                        aria-controls={`faq-answer-${i}`}
                                    >
                                        <h3
                                            className={`text-lg font-bold transition-colors ${
                                                isOpen
                                                    ? "text-qt-gold"
                                                    : "text-neutral-200 group-hover:text-qt-gold"
                                            }`}
                                        >
                                            {faq.question}
                                        </h3>

                                        <div
                                            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                                                isOpen
                                                    ? "bg-qt-gold/20"
                                                    : "bg-white/5 group-hover:bg-qt-gold/20"
                                            }`}
                                        >
                                            <svg
                                                className={`w-5 h-5 transition-all ${
                                                    isOpen
                                                        ? "text-qt-gold rotate-180"
                                                        : "text-neutral-500 group-hover:text-qt-gold"
                                                }`}
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth="2"
                                                    d="M19 9l-7 7-7-7"
                                                />
                                            </svg>
                                        </div>
                                    </button>

                                    <div
                                        id={`faq-answer-${i}`}
                                        className={`grid transition-all duration-300 ease-in-out ${
                                            isOpen
                                                ? "grid-rows-[1fr] opacity-100 pb-6"
                                                : "grid-rows-[0fr] opacity-0"
                                        }`}
                                    >
                                        <div className="overflow-hidden">
                                            <p className="text-sm sm:text-base leading-relaxed text-neutral-400 pr-12">
                                                {faq.answer}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}

                        <div className="mt-8 text-left">
                            <Link
                                href="/faq"
                                className="text-qt-gold font-bold text-[14px] tracking-wider uppercase hover:text-qt-goldBright transition-colors inline-flex items-center gap-2 group"
                            >
                                See All
                                <span className="text-xl leading-none group-hover:translate-x-1.5 transition-transform duration-300">
                                    &rsaquo;
                                </span>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 lg:px-8 max-w-[1200px] pb-12">
                <div className="bg-qt-darker p-6 sm:p-8 lg:p-12 w-full max-w-[900px] mx-auto text-neutral-400 rounded-3xl border border-white/5">
                    {disclaimerItems.map((item, index) => {
                        const isOpen = openDisclaimerIndex === index;

                        return (
                            <div
                                key={item.title}
                                className="border-b border-white/5 last:border-b-0"
                            >
                                <button
                                    type="button"
                                    onClick={() => toggleDisclaimer(index)}
                                    className="w-full py-5 flex items-center justify-between gap-6 text-left group"
                                    aria-expanded={isOpen}
                                    aria-controls={`disclaimer-answer-${index}`}
                                >
                                    <span className="font-medium text-[15px] text-white group-hover:text-qt-gold transition-colors">
                                        {item.title}
                                    </span>

                                    <span
                                        className={`font-bold text-xl transition-all ${
                                            isOpen
                                                ? "text-qt-gold rotate-45"
                                                : "text-neutral-600 group-hover:text-white"
                                        }`}
                                    >
                                        +
                                    </span>
                                </button>

                                <div
                                    id={`disclaimer-answer-${index}`}
                                    className={`grid transition-all duration-300 ease-in-out ${
                                        isOpen
                                            ? "grid-rows-[1fr] opacity-100 pb-5"
                                            : "grid-rows-[0fr] opacity-0"
                                    }`}
                                >
                                    <div className="overflow-hidden">
                                        <p className="text-sm sm:text-base leading-relaxed text-neutral-400 pr-8">
                                            {item.content}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            
        </section>
    );
}