"use client";

import { Icons } from "@/components/ui/icons";

const faqs = [
    {
        question: "When did Questrade start?",
    },
    {
        question: "Is Questrade only online?",
    },
    {
        question: "How can I invest with Questrade?",
    },
];

export default function FAQSection() {
    return (
        <section className="bg-qt-dark w-full relative pb-20 border-t border-white/5">
            {/* FAQ Area */}
            <div className="container mx-auto px-4 lg:px-8 max-w-[900px] text-center pt-20 lg:pt-32 pb-16">
                <h2 className="font-serif text-[32px] lg:text-[44px] font-bold text-white mb-12 lg:mb-16 tracking-tight">
                    Get answers to frequently asked questions
                </h2>

                <div className="text-left flex flex-col items-center">
                    <div className="w-full max-w-[800px] bg-black/50 backdrop-blur-md rounded-3xl p-8 lg:p-12 shadow-soft border border-white/5">
                        {faqs.map((faq, i) => (
                            <div key={i} className="py-6 flex items-center justify-between cursor-pointer group border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors -mx-8 px-8 lg:-mx-12 lg:px-12">
                                <h3 className="text-lg font-bold text-neutral-200 group-hover:text-qt-gold transition-colors">
                                    {faq.question}
                                </h3>
                                <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-qt-gold/20 transition-colors">
                                    <svg className="w-5 h-5 text-neutral-500 group-hover:text-qt-gold transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                </div>
                            </div>
                        ))}

                        <div className="mt-8 text-left">
                            <button className="text-qt-gold font-bold text-[14px] tracking-wider uppercase hover:text-qt-goldBright transition-colors inline-flex items-center gap-2 group">
                                SEE ALL <span className="text-xl leading-none group-hover:translate-x-1.5 transition-transform duration-300">&rsaquo;</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Disclaimers Area */}
            <div className="container mx-auto px-4 lg:px-8 max-w-[1200px] pb-12">
                <div className="bg-qt-darker p-8 lg:p-12 w-full max-w-[900px] mx-auto text-neutral-400 rounded-3xl border border-white/5">
                    <div className="py-5 flex items-center justify-between cursor-pointer border-b border-white/5 group">
                        <span className="font-medium text-[15px] group-hover:text-white transition-colors">Disclaimers</span>
                        <span className="font-bold text-xl text-neutral-600 group-hover:text-white transition-colors">+</span>
                    </div>
                    <div className="py-5 flex items-center justify-between cursor-pointer group">
                        <span className="font-medium text-[15px] group-hover:text-white transition-colors">2026 Cashback on Qualifying Transfer Offer Terms and Conditions</span>
                        <span className="font-bold text-xl text-neutral-600 group-hover:text-white transition-colors">+</span>
                    </div>
                </div>
            </div>

            {/* Sticky Chat Widget */}
            <div className="fixed bottom-8 right-8 w-14 h-14 bg-qt-gold rounded-full shadow-glow flex items-center justify-center cursor-pointer z-50 hover:bg-qt-goldBright hover:-translate-y-1 transition-all duration-300">
                <svg className="w-6 h-6 text-black" fill="currentColor" viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z" /><path d="M7 9h10v2H7zM7 12h7v2H7z" /></svg>
            </div>
        </section>
    );
}
