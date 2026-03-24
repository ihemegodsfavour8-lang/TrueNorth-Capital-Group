"use client";

import { Button } from "@/components/ui/button";

export default function CTABanner() {
    return (
        <section className="bg-[#EBECEE] py-16 w-full">
            <div className="container mx-auto px-4 lg:px-8 max-w-5xl flex flex-col md:flex-row items-center justify-center gap-8 text-center md:text-left">
                <h2 className="text-2xl lg:text-[28px] text-gray-800 font-serif font-normal text-center w-full md:w-auto">
                    Ready to open an account and take charge of your financial future?
                </h2>
                <Button size="lg" className="px-8 text-sm tracking-wider font-bold rounded-md bg-[#389B3C] hover:bg-[#346023] uppercase">
                    Get Started
                </Button>
            </div>
        </section>
    );
}
