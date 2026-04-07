"use client";

import { Icons } from "@/components/ui/icons";
import Image from "next/image";
import { APP_NAME } from "@/lib/branding";

export default function TestimonialSection() {
    return (
        <section className="bg-qt-darker py-16 lg:py-32 w-full">
            <div className="container mx-auto px-4 lg:px-8 max-w-[1400px]">
                <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20">

                    <div className="flex-[0.8] w-full max-w-xl">
                        <h2 className="font-serif text-3xl sm:text-[40px] lg:text-[48px] leading-[1.1] font-bold text-white mb-8">
                            Invest with<br />
                            Canada&apos;s largest<br />
                            independent online<br />
                            brokerage³
                        </h2>
                        <p className="text-lg lg:text-xl text-neutral-400">
                            See why clients trust {APP_NAME}.
                        </p>
                    </div>

                    <div className="flex-[1.2] w-full relative">
                        <div className="flex gap-6 overflow-x-auto pb-4 snap-x snap-mandatory lg:overflow-hidden lg:pb-0">

                            <div className="flex flex-col items-center snap-center">
                                <div className="bg-[#111] border border-white/5 text-white p-6 sm:p-10 lg:p-12 w-[min(86vw,480px)] shadow-glow flex-shrink-0 relative">
                                    <div className="flex items-center gap-6 mb-8">
                                        <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-600 flex-shrink-0">
                                            <Image
                                                src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=256&auto=format&fit=crop"
                                                alt="Pascal C."
                                                width={64}
                                                height={64}
                                                unoptimized
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                        <div className="font-bold text-qt-gold tracking-widest uppercase text-sm">
                                            PASCAL C.
                                        </div>
                                    </div>
                                    <p className="text-lg lg:text-xl leading-relaxed italic text-gray-300">
                                        {`"${APP_NAME} gives me institutional-level discipline with a platform that still feels direct and clear to use."`}
                                    </p>
                                </div>
                                <div className="flex justify-center gap-3 mt-8">
                                    <div className="w-3 h-3 rounded-full bg-qt-gold"></div>
                                    <div className="w-3 h-3 rounded-full bg-white/20"></div>
                                    <div className="w-3 h-3 rounded-full bg-white/20"></div>
                                    <div className="w-3 h-3 rounded-full bg-white/20"></div>
                                </div>
                            </div>

                            <div className="flex flex-col items-center opacity-70 snap-center">
                                <div className="bg-[#111] border border-white/5 text-white p-6 sm:p-10 lg:p-12 w-[min(86vw,480px)] shadow-glow flex-shrink-0 relative">
                                    <div className="flex items-center gap-6 mb-8">
                                        <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-600 flex-shrink-0">
                                            <Image
                                                src="https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=256&auto=format&fit=crop"
                                                alt="Linda M."
                                                width={64}
                                                height={64}
                                                unoptimized
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                    </div>
                                    <p className="text-lg lg:text-xl leading-relaxed italic text-gray-300">
                                        &quot;I like the fact that I am able to make my own decisions...&quot;
                                    </p>
                                </div>
                            </div>

                        </div>

                        <div className="absolute right-0 top-[40%] -translate-y-[50%] z-20 hidden items-center justify-center lg:flex">
                            <button className="btn-icon rounded-full bg-qt-gold text-black hover:bg-qt-goldBright hover:text-black">
                                <Icons.chevronDown className="w-6 h-6 -rotate-90 stroke-[3]" />
                            </button>
                        </div>

                        <div className="absolute top-0 right-0 bottom-0 w-32 bg-gradient-to-l from-qt-darker to-transparent z-10 pointer-events-none hidden lg:block" />

                    </div>

                </div>
            </div>
        </section>
    );
}
