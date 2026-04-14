import Link from "next/link";
import { Icons } from "@/components/ui/icons";
import { APP_NAME } from "@/lib/branding";

const FOOTER_LINKS = [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Use", href: "/terms" },
    { label: "Risk Disclosure", href: "/risk" },
    { label: "Contact", href: "/contact" },
];

export default function Footer() {
    return (
        <footer className="w-full border-t border-white/10 bg-qt-darker py-16 text-neutral-300">
            <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 lg:px-8">

                <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">

                    {/* LEFT BRAND */}
                    <div className="flex items-start gap-3">
                        <Icons.logo className="h-9 text-qt-gold" />

                        <div>
                            <p className="font-serif text-lg tracking-[0.06em] text-white">
                                {APP_NAME}
                            </p>

                            <p className="mt-2 text-sm text-neutral-400 max-w-md">
                                Private investing for disciplined long-term growth.
                            </p>

                            <p className="mt-1 text-sm text-neutral-500 max-w-md">
                                Secure access. Transparent reporting. Professional oversight.
                            </p>
                        </div>
                    </div>

                    {/* RIGHT LINKS */}
                    <nav className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
                        {FOOTER_LINKS.map((item) => (
                            <Link
                                key={item.label}
                                href={item.href}
                                className="relative text-neutral-400 transition-colors duration-200 hover:text-qt-gold after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:bg-qt-gold/80 after:transition-[width] after:duration-300 after:ease-out hover:after:w-full"
                            >
                                {item.label}
                            </Link>
                        ))}
                    </nav>

                </div>

                <div className="h-px w-full bg-white/10" />

                {/* BOTTOM */}
                <div className="flex flex-col items-start justify-between gap-3 text-xs text-neutral-500 sm:flex-row sm:items-center">
                    <p>
                        © {new Date().getFullYear()} {APP_NAME}. All rights reserved.
                    </p>
                </div>

            </div>
        </footer>
    );
}