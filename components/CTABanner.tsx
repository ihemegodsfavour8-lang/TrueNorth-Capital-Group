"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function CTABanner() {
    return (
        <section className="bg-qt-dark py-16 w-full border-y border-white/10">
            <div className="container mx-auto px-4 lg:px-8 max-w-5xl flex flex-col md:flex-row items-center justify-center gap-8 text-center md:text-left">
                <h2 className="text-2xl lg:text-[28px] text-white font-serif font-normal text-center w-full md:w-auto">
                    Start investing with a structured portfolio designed for long-term growth and capital preservation.
                </h2>
                <Button asChild size="lg" className="w-full sm:w-auto">
                    <Link href="/signup">START INVESTING</Link>
                </Button>
            </div>
        </section>
    );
}
