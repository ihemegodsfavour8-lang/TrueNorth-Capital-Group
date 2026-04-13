"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useState } from "react";
import { Icons } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { logoutUser } from "@/lib/client/logout";

const NAV_ITEMS = [
    { label: "Private Investments", href: "/private-investments", hasDropdown: true },
    { label: "Managed Portfolios", href: "/managed-portfolios", hasDropdown: true },
    { label: "Premium Access", href: "/premium-access", hasDropdown: false },
    { label: "Account Types", href: "/account-types", hasDropdown: true },
    { label: "Learning", href: "/learning", hasDropdown: true },
];

export default function Header() {
    const { data: session, status } = useSession();
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const handleLogout = async () => {
        if (isLoggingOut) return;
        setIsLoggingOut(true);
        await logoutUser("/login");
    };

    const closeMobileMenu = () => setIsMobileMenuOpen(false);

    const isAuthenticated = status === "authenticated" && !!session;
    const isLoadingSession = status === "loading";

    return (
        <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-[#050505]/95 shadow-soft backdrop-blur-xl transition-all duration-300">
            <div className="container mx-auto flex h-20 items-center justify-between px-4 lg:px-8">
                <Link href="/" className="group flex min-w-0 shrink-0 items-center gap-2.5">
                    <Icons.logo className="h-9 w-auto text-qt-gold transition-transform duration-300 group-hover:scale-105 sm:h-10" />
                </Link>

                <nav className="mx-8 hidden flex-1 items-center justify-center gap-6 xl:flex">
                    {NAV_ITEMS.map((item) => (
                        <Link
                            key={item.label}
                            href={item.href}
                            className="group flex items-center gap-1.5 text-sm font-medium text-neutral-300 transition-all duration-200 hover:text-qt-gold"
                        >
                            {item.label}
                            {item.hasDropdown ? (
                                <Icons.chevronDown className="h-4 w-4 text-neutral-500 transition-colors duration-200 group-hover:text-qt-gold" />
                            ) : null}
                        </Link>
                    ))}
                </nav>

                <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3 lg:gap-5">
                    {isLoadingSession ? null : isAuthenticated ? (
                        <div className="flex items-center gap-2 sm:gap-4">
                            <Link href="/dashboard" className="btn-secondary sm:hidden">
                                Dashboard
                            </Link>

                            <div className="hidden items-center gap-4 sm:flex">
                                <Link href="/dashboard" className="btn-secondary">
                                    Dashboard
                                </Link>
                            </div>

                            <Button
                                variant="outline"
                                onClick={handleLogout}
                                disabled={isLoggingOut}
                                className="hidden shadow-sm transition-all duration-300 hover:shadow-md sm:inline-flex"
                            >
                                {isLoggingOut ? "Logging out..." : "Log out"}
                            </Button>
                        </div>
                    ) : (
                        <>
                            <Link
                                href="/login"
                                className="relative text-sm font-semibold text-neutral-200 transition-colors hover:text-qt-gold after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-0 after:bg-qt-gold after:transition-all hover:after:w-full"
                            >
                                Log in
                            </Link>

                            <Button asChild size="default" className="hidden sm:inline-flex">
                                <Link href="/signup">Open an account</Link>
                            </Button>
                        </>
                    )}

                    <button
                        type="button"
                        className="btn-icon xl:hidden"
                        aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
                        aria-expanded={isMobileMenuOpen}
                        onClick={() => setIsMobileMenuOpen((open) => !open)}
                    >
                        {isMobileMenuOpen ? (
                            <Icons.close className="h-5 w-5" />
                        ) : (
                            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M4 7h16M4 12h16M4 17h16"
                                />
                            </svg>
                        )}
                    </button>
                </div>
            </div>

            {isMobileMenuOpen ? (
                <div className="border-t border-white/10 bg-[#060606]/98 shadow-glass backdrop-blur-xl xl:hidden">
                    <div className="container mx-auto px-4 py-5 lg:px-8">
                        <nav className="grid gap-2">
                            {NAV_ITEMS.map((item) => (
                                <Link
                                    key={item.label}
                                    href={item.href}
                                    onClick={closeMobileMenu}
                                    className="flex items-center justify-between rounded-xl border border-white/10 bg-white/3 px-4 py-3 text-sm font-semibold text-neutral-200 transition-colors hover:border-qt-gold/50 hover:bg-qt-gold/10 hover:text-qt-gold"
                                >
                                    {item.label}
                                    {item.hasDropdown ? (
                                        <Icons.chevronDown className="h-4 w-4 text-neutral-500" />
                                    ) : null}
                                </Link>
                            ))}
                        </nav>

                        <div className="mt-5 grid gap-3 sm:grid-cols-2">
                            {isLoadingSession ? null : isAuthenticated ? (
                                <>
                                    <Button asChild className="w-full">
                                        <Link href="/dashboard" onClick={closeMobileMenu}>
                                            Go to Dashboard
                                        </Link>
                                    </Button>

                                    <Button
                                        variant="outline"
                                        onClick={() => {
                                            closeMobileMenu();
                                            void handleLogout();
                                        }}
                                        disabled={isLoggingOut}
                                        className="w-full"
                                    >
                                        {isLoggingOut ? "Logging out..." : "Log out"}
                                    </Button>
                                </>
                            ) : (
                                <>
                                    <Button asChild className="w-full">
                                        <Link href="/signup" onClick={closeMobileMenu}>
                                            Open an account
                                        </Link>
                                    </Button>

                                    <Button asChild variant="outline" className="w-full">
                                        <Link href="/login" onClick={closeMobileMenu}>
                                            Log in
                                        </Link>
                                    </Button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            ) : null}
        </header>
    );
}