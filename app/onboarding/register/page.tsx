"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Icons } from "@/components/ui/icons";

export default function OnboardingRegisterPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    const [form, setForm] = useState({
        name: "",
        email: "",
        phone: "",
        countryOfResidence: "",
        password: "",
        agree: false,
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (!form.agree) {
            setError("You must agree to the Terms and Privacy Policy.");
            return;
        }

        setIsLoading(true);
        try {
            const res = await fetch("/api/auth/signup", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: form.name,
                    email: form.email,
                    phone: form.phone,
                    countryOfResidence: form.countryOfResidence,
                    password: form.password,
                }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.message || "Registration failed");

            sessionStorage.setItem(
                "trustvest:onboardingCredentials",
                JSON.stringify({ email: form.email, password: form.password })
            );
            router.push(`/onboarding/verify?email=${encodeURIComponent(form.email)}`);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Registration failed");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-qt-matte text-white flex items-center justify-center p-4">
            <div className="w-full max-w-xl bg-qt-dark/50 border border-white/10 rounded-lg p-10">
                <div className="flex items-center justify-center mb-8">
                    <Icons.logo className="h-10 text-qt-gold mr-3" />
                    <h1 className="text-2xl font-serif tracking-widest uppercase">Secure Registration</h1>
                </div>

                {error && (
                    <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-md text-red-400 text-sm">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-xs font-bold tracking-wider text-neutral-400 uppercase mb-2">Full Name (legal name)</label>
                        <input
                            required
                            className="w-full h-12 px-4 rounded-sm border border-white/5 bg-qt-matte focus:bg-black focus:ring-1 focus:ring-qt-gold focus:border-qt-gold transition-all outline-none text-white"
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            disabled={isLoading}
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold tracking-wider text-neutral-400 uppercase mb-2">Email Address</label>
                        <input
                            type="email"
                            required
                            className="w-full h-12 px-4 rounded-sm border border-white/5 bg-qt-matte focus:bg-black focus:ring-1 focus:ring-qt-gold focus:border-qt-gold transition-all outline-none text-white"
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                            disabled={isLoading}
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold tracking-wider text-neutral-400 uppercase mb-2">Phone Number</label>
                        <input
                            required
                            className="w-full h-12 px-4 rounded-sm border border-white/5 bg-qt-matte focus:bg-black focus:ring-1 focus:ring-qt-gold focus:border-qt-gold transition-all outline-none text-white"
                            value={form.phone}
                            onChange={(e) => setForm({ ...form, phone: e.target.value })}
                            disabled={isLoading}
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold tracking-wider text-neutral-400 uppercase mb-2">Country of Residence</label>
                        <input
                            required
                            className="w-full h-12 px-4 rounded-sm border border-white/5 bg-qt-matte focus:bg-black focus:ring-1 focus:ring-qt-gold focus:border-qt-gold transition-all outline-none text-white"
                            value={form.countryOfResidence}
                            onChange={(e) => setForm({ ...form, countryOfResidence: e.target.value })}
                            disabled={isLoading}
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold tracking-wider text-neutral-400 uppercase mb-2">Password</label>
                        <input
                            type="password"
                            required
                            minLength={6}
                            className="w-full h-12 px-4 rounded-sm border border-white/5 bg-qt-matte focus:bg-black focus:ring-1 focus:ring-qt-gold focus:border-qt-gold transition-all outline-none text-white tracking-widest"
                            value={form.password}
                            onChange={(e) => setForm({ ...form, password: e.target.value })}
                            disabled={isLoading}
                        />
                    </div>

                    <label className="flex items-start gap-3 text-sm text-neutral-400">
                        <input
                            type="checkbox"
                            checked={form.agree}
                            onChange={(e) => setForm({ ...form, agree: e.target.checked })}
                            disabled={isLoading}
                            className="mt-1"
                        />
                        <span>
                            I agree to <Link href="#" className="text-qt-gold hover:text-white transition-colors">Terms</Link> &{" "}
                            <Link href="#" className="text-qt-gold hover:text-white transition-colors">Privacy Policy</Link>
                        </span>
                    </label>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full h-12 text-sm font-bold tracking-widest uppercase bg-qt-gold hover:bg-qt-goldBright text-black rounded-sm transition-all duration-300 disabled:opacity-50"
                    >
                        {isLoading ? "Creating..." : "Continue"}
                    </button>

                    <div className="text-center text-sm text-neutral-400 pt-2">
                        Have an account already?{" "}
                        <Link href="/login" className="text-qt-gold hover:text-white transition-colors font-semibold">
                            Login
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
}
