"use client"

import Link from "next/link"
import { useState } from "react"
import { Icons } from "@/components/ui/icons"

export default function PromoBanner() {
    const [isVisible, setIsVisible] = useState(true)

    if (!isVisible) return null

    return (
        <div className="bg-qt-gold/10 border-b border-qt-gold/20 w-full shadow-soft animate-fade-in relative z-[60]">
            <div className="container mx-auto px-4 lg:px-8 py-2.5 flex items-start sm:items-center justify-between gap-4">
                <div className="flex gap-3">
                    <Icons.info className="w-5 h-5 text-qt-gold flex-shrink-0 mt-0.5" />
                    <div className="text-sm font-medium">
                        <span className="text-gray-800">
                            Secure onboarding is available online.
                        </span>
                        <span className="text-gray-700 hidden sm:inline ml-1">
                            Don&apos;t wait until the last minute. <Link href="/signup" className="text-qt-gold font-semibold transition-all hover:underline">Open an account today</Link>
                        </span>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={() => setIsVisible(false)}
                    className="text-white/60 hover:text-qt-gold hover:bg-white/5 rounded-full p-1 transition-all flex-shrink-0"
                    aria-label="Dismiss announcement"
                >
                    <Icons.close className="w-4 h-4" />
                </button>
            </div>
        </div>
    )
}
