import Link from "next/link";
import { Icons } from "@/components/ui/icons";
import { APP_NAME, APP_PLATFORM_SUBTITLE, APP_TAGLINE } from "@/lib/branding";

const FOOTER_LINKS = [
    { label: "Privacy Policy", href: "#" },
    { label: "Terms of Service", href: "#" },
    { label: "Risk Disclosure", href: "#" },
    { label: "Support", href: "#" },
];

export default function Footer() {
    return (
        <footer className="w-full border-t border-white/10 bg-qt-darker py-16 text-neutral-300">
            <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 lg:px-8">
                <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
                    <div className="flex items-start gap-3">
                        <Icons.logo className="h-9 text-qt-gold" />
                        <div>
                            <p className="font-serif text-lg tracking-[0.06em] text-white">{APP_NAME}</p>
                            <p className="mt-1 text-xs uppercase tracking-[0.16em] text-neutral-400">
                                {APP_PLATFORM_SUBTITLE}
                            </p>
                            <p className="mt-3 max-w-md text-sm text-neutral-400">{APP_TAGLINE}</p>
                        </div>
                    </div>

                    <nav className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
                        {FOOTER_LINKS.map((item) => (
                            <Link
                                key={item.label}
                                href={item.href}
                                className="transition-colors hover:text-qt-gold"
                            >
                                {item.label}
                            </Link>
                        ))}
                    </nav>
                </div>

                <div className="h-px w-full bg-white/10" />

                <div className="flex flex-col items-start justify-between gap-3 text-xs text-neutral-500 sm:flex-row sm:items-center">
                    <p>© {APP_NAME}</p>
                    <p>All rights reserved</p>
                </div>
            </div>
        </footer>
    );
}
