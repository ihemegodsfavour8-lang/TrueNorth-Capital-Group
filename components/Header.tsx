"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Icons } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";

const NAV_ITEMS = [
    { label: "Self-Directed Investing", hasDropdown: true },
    { label: "Questwealth Portfolios", hasDropdown: true },
    { label: "Questrade Plus", hasDropdown: false },
    { label: "Account types", hasDropdown: true },
    { label: "Pricing", hasDropdown: true },
    { label: "Learning", hasDropdown: true },
];

export default function Header() {
    const { data: session } = useSession();

    return (
        <header className="sticky top-0 z-50 w-full bg-[#050505]/95 backdrop-blur-md border-b border-white/10 shadow-soft transition-all duration-300">
            <div className="container mx-auto px-4 lg:px-8 h-[80px] flex items-center justify-between">

                {/* Left: Logo */}
                <Link href="/" className="flex-shrink-0 mr-8 group">
                    <Icons.logo className="h-10 w-auto transition-transform duration-300 group-hover:scale-105 text-qt-gold" />
                </Link>

                {/* Center: Desktop Navigation */}
                <nav className="hidden xl:flex items-center gap-6 flex-1">
                    {NAV_ITEMS.map((item, i) => (
                        <button
                            key={i}
                            className="group flex items-center gap-1.5 text-sm text-neutral-300 hover:text-qt-gold font-medium transition-all duration-200 cursor-pointer"
                        >
                            {item.label}
                            {item.hasDropdown && (
                                <Icons.chevronDown className="w-4 h-4 text-neutral-500 group-hover:text-qt-gold transition-colors duration-200" />
                            )}
                        </button>
                    ))}
                </nav>

                {/* Right: Actions */}
                <div className="flex items-center gap-4 lg:gap-6 flex-shrink-0 ml-auto">
                    <button className="text-neutral-400 hover:text-qt-gold hover:bg-white/10 p-2 rounded-full transition-all cursor-pointer hidden sm:block">
                        <Icons.search className="w-5 h-5" />
                    </button>

                    {session ? (
                        <div className="flex items-center gap-4">
                            <span className="text-neutral-300 font-medium hidden sm:block">
                                Hello, {session.user?.name}
                            </span>
                            <Button
                                variant="outline"
                                onClick={() => signOut()}
                                className="shadow-sm hover:shadow-md transition-all duration-300"
                            >
                                Log out
                            </Button>
                        </div>
                    ) : (
                        <>
                            <Link
                                href="/login"
                                className="text-neutral-300 hover:text-qt-gold font-semibold text-sm transition-colors hidden sm:block relative after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-0 after:bg-qt-gold after:transition-all hover:after:w-full"
                            >
                                Log in
                            </Link>
                            <Button asChild size="default" className="shadow-soft hover:shadow-glow hover:-translate-y-0.5 transition-all duration-300">
                                <Link href="/onboarding/start">Open an account</Link>
                            </Button>
                        </>
                    )}
                </div>
            </div>
        </header>
    );
}
