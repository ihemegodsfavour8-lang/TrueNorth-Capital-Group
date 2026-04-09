"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Icons } from "@/components/ui/icons";
import { CountrySelect } from "@/components/ui/country-select";
import { APP_NAME, STORAGE_KEYS } from "@/lib/branding";
import { APPROVED_COUNTRIES, detectCountryFromLocale } from "@/lib/countries";

const normalizeEmail = (value: string) => value.toLowerCase().trim();

export default function OnboardingRegisterPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const [form, setForm] = useState({
        name: "",
        email: "",
        countryOfResidence: "",
        password: "",
        agree: false,
    });

    useEffect(() => {
        if (typeof window === "undefined") return;
        const locales = [navigator.language, ...(navigator.languages || [])].filter(Boolean);
        const detectedCountry = detectCountryFromLocale(locales);
        if (!detectedCountry) return;
        setForm((prev) => (prev.countryOfResidence ? prev : { ...prev, countryOfResidence: detectedCountry }));
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (!form.agree) {
            setError("You must agree to the Terms and Privacy Policy.");
            return;
        }
        if (!form.countryOfResidence) {
            setError("Please select your country of residence.");
            return;
        }
        if (!APPROVED_COUNTRIES.includes(form.countryOfResidence)) {
            setError("Please select a valid country of residence.");
            return;
        }

        setIsLoading(true);
        try {
            const normalizedEmail = normalizeEmail(form.email);
            const res = await fetch("/api/auth/signup", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: form.name.trim(),
                    email: normalizedEmail,
                    countryOfResidence: form.countryOfResidence,
                    password: form.password,
                }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.message || "Registration failed");

            sessionStorage.setItem(
                STORAGE_KEYS.onboardingCredentials,
                JSON.stringify({ email: normalizedEmail, password: form.password })
            );
            router.push(`/onboarding/verify?email=${encodeURIComponent(normalizedEmail)}`);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Registration failed");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_18%_12%,rgba(255,209,102,0.14),transparent_45%),radial-gradient(circle_at_85%_2%,rgba(255,255,255,0.12),transparent_40%),linear-gradient(180deg,#0B1735_0%,#091737_42%,#060C1D_100%)] text-white">
            <div className="pointer-events-none absolute inset-0 opacity-[0.14] [background-image:linear-gradient(to_right,rgba(255,255,255,0.12)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:64px_64px]" />
            <div className="pointer-events-none absolute -left-24 top-16 h-64 w-64 rounded-full bg-qt-gold/20 blur-[90px]" />
            <div className="pointer-events-none absolute -right-20 top-28 h-72 w-72 rounded-full bg-white/10 blur-[110px]" />

            <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-6 pt-6 lg:px-10">
                <Link href="/onboarding/start" className="inline-flex items-center gap-3 rounded-full border border-white/15 bg-white/5 px-4 py-2 backdrop-blur-md">
                    <Icons.logo className="h-6 text-qt-gold" />
                    <span className="font-serif text-xs tracking-[0.08em] text-white/95 sm:text-sm">{APP_NAME}</span>
                </Link>
                <Link
                    href="/login"
                    className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-300 transition-colors hover:text-white"
                >
                    Client Login
                </Link>
            </header>

            <main className="relative z-10 mx-auto flex min-h-[calc(100vh-88px)] w-full max-w-6xl items-center px-6 pb-10 pt-6 lg:px-10 lg:pb-16 lg:pt-10">
                <section className="w-full max-w-2xl rounded-2xl border border-white/15 bg-gradient-to-br from-[#102654]/85 via-[#0C214C]/82 to-[#081733]/88 p-8 shadow-[0_30px_90px_-45px_rgba(0,0,0,0.85)] backdrop-blur-xl sm:p-10 lg:p-12">
                    <div className="mb-7 text-center">
                        <div className="inline-flex items-center gap-2 rounded-full border border-qt-gold/35 bg-qt-gold/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-qt-gold">
                            <Icons.shield className="h-3.5 w-3.5" />
                            Account Setup
                        </div>
                        <h1 className="mt-4 font-serif text-3xl tracking-[0.1em] uppercase text-white">Secure Registration</h1>
                        <p className="mt-3 text-sm text-neutral-300">
                            Create your account to begin identity verification and access your private investment portal.
                        </p>
                    </div>

                    {error && (
                        <div className="mb-6 rounded-lg border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="mb-2 block text-xs font-bold uppercase tracking-[0.16em] text-neutral-400">Full Name (legal name)</label>
                            <input
                                required
                                className="h-12 w-full rounded-md border border-white/15 bg-black/25 px-4 text-white outline-none transition-all focus:border-qt-gold focus:ring-1 focus:ring-qt-gold"
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                                disabled={isLoading}
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-xs font-bold uppercase tracking-[0.16em] text-neutral-400">Email Address</label>
                            <input
                                type="email"
                                required
                                className="h-12 w-full rounded-md border border-white/15 bg-black/25 px-4 text-white outline-none transition-all focus:border-qt-gold focus:ring-1 focus:ring-qt-gold"
                                value={form.email}
                                onChange={(e) => setForm({ ...form, email: e.target.value })}
                                disabled={isLoading}
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-xs font-bold uppercase tracking-[0.16em] text-neutral-400">Country of Residence</label>
                            <CountrySelect
                                id="countryOfResidence"
                                value={form.countryOfResidence}
                                onChange={(country) => setForm({ ...form, countryOfResidence: country })}
                                countries={APPROVED_COUNTRIES}
                                placeholder="Select Country"
                                disabled={isLoading}
                            />
                        </div>

                        <div className="relative">
                            <label className="mb-2 block text-xs font-bold uppercase tracking-[0.16em] text-neutral-400">Password</label>
                            <input
                                type={showPassword ? "text" : "password"}
                                required
                                minLength={6}
                                className="h-12 w-full rounded-md border border-white/15 bg-black/25 px-4 pr-11 text-white outline-none transition-all focus:border-qt-gold focus:ring-1 focus:ring-qt-gold"
                                value={form.password}
                                onChange={(e) => setForm({ ...form, password: e.target.value })}
                                disabled={isLoading}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((v) => !v)}
                                className="absolute right-3 top-[52px] -translate-y-1/2 text-neutral-400 transition-colors hover:text-white"
                                aria-label="Toggle password visibility"
                                disabled={isLoading}
                            >
                                {showPassword ? (
                                    <Icons.eyeOff className="h-4 w-4" />
                                ) : (
                                    <Icons.eye className="h-4 w-4" />
                                )}
                            </button>
                        </div>

                        <label className="flex items-start gap-3 text-sm text-neutral-300">
                            <input
                                type="checkbox"
                                checked={form.agree}
                                onChange={(e) => setForm({ ...form, agree: e.target.checked })}
                                disabled={isLoading}
                                className="mt-1"
                            />
                            <span>
                                I agree to <Link href="#" className="text-qt-gold transition-colors hover:text-white">Terms</Link> and{" "}
                                <Link href="#" className="text-qt-gold transition-colors hover:text-white">Privacy Policy</Link>
                            </span>
                        </label>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="btn-primary w-full"
                        >
                            {isLoading ? "Creating..." : "Continue"}
                        </button>

                        <div className="pt-2 text-center text-sm text-neutral-400">
                            Have an account already?{" "}
                            <Link href="/login" className="font-semibold text-qt-gold transition-colors hover:text-white">
                                Login
                            </Link>
                        </div>
                    </form>
                </section>
            </main>
        </div>
    );
}
