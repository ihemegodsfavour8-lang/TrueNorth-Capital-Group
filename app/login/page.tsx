"use client";

import { useState } from "react";
import { signIn, useSession } from "next-auth/react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Icons } from "@/components/ui/icons";

export default function LoginPage() {
    const router = useRouter();
    const { status } = useSession();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [resendCooldown, setResendCooldown] = useState(0);

    useEffect(() => {
        if (status === "authenticated") {
            router.push("/dashboard");
        }
    }, [status, router]);

    useEffect(() => {
        if (email) return;
        const prefill = new URLSearchParams(window.location.search).get("email");
        if (prefill) setEmail(prefill);
    }, [email]);

    useEffect(() => {
        const tick = setInterval(() => {
            setResendCooldown((s) => (s > 0 ? s - 1 : 0));
        }, 1000);
        return () => clearInterval(tick);
    }, []);

    // Auth Flow State
    const [step, setStep] = useState<"credentials" | "2fa">("credentials");
    const [twoFactorCode, setTwoFactorCode] = useState("");

    const requestOtp = async () => {
        setIsLoading(true);
        setError("");

        try {
            const res = await fetch("/api/auth/request-otp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(data.message || "Authentication failed");
            }

            if (data?.otp) {
                alert(`DEV OTP: ${data.otp}`);
            }

            setResendCooldown(30);
            return true;
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Authentication failed");
            return false;
        } finally {
            setIsLoading(false);
        }
    };

    const handleCredentialsSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const ok = await requestOtp();
        if (ok) setStep("2fa");
    };

    const handle2FASubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");

        try {
            const verifyRes = await fetch("/api/auth/verify-otp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, code: twoFactorCode }),
            });
            const verifyData = await verifyRes.json().catch(() => ({}));
            if (!verifyRes.ok) {
                throw new Error(verifyData.message || "Invalid verification code");
            }

            const res = await signIn("credentials", {
                email,
                password,
                redirect: false,
            });

            if (res?.error) {
                throw new Error("Authentication failed");
            }

            router.push("/dashboard");
            router.refresh();
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Authentication failed");
            setStep("credentials");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-qt-matte flex flex-col justify-center items-center p-4 font-sans text-neutral-200">
            {/* Minimal Logo */}
            <Link href="/" className="mb-10 flex items-center justify-center">
                <div className="flex items-center gap-2">
                    <Icons.logo className="h-8 text-qt-gold" />
                    <span className="font-serif font-bold text-xl tracking-widest text-white uppercase">TrustVest</span>
                </div>
            </Link>

            {/* Login Card */}
            <div className="w-full max-w-md bg-qt-dark rounded-sm p-8 lg:p-12 shadow-soft border-t border-qt-gold/20 relative overflow-hidden animate-fade-in">

                {/* Header Section */}
                <div className="text-center mb-10">
                    <div className="inline-flex items-center gap-2 justify-center mb-4">
                        <Icons.lock className="w-4 h-4 text-qt-gold" />
                        <span className="text-[10px] uppercase tracking-[0.2em] text-qt-gold font-bold">Secure Access Portal</span>
                    </div>
                </div>

                {error && (
                    <div className="bg-red-900/10 text-red-400 p-4 rounded-sm text-sm font-medium mb-6 border border-red-900/30 flex items-center gap-3">
                        <Icons.info className="w-4 h-4 flex-shrink-0" />
                        {error}
                    </div>
                )}

                {step === "credentials" ? (
                    <form onSubmit={handleCredentialsSubmit} className="space-y-6">
                        <div>
                            <label className="block text-xs font-bold tracking-wider text-neutral-400 uppercase mb-2" htmlFor="email">
                                Email / Client ID
                            </label>
                            <input
                                id="email"
                                type="text"
                                required
                                className="w-full h-12 px-4 rounded-sm border border-white/5 bg-qt-matte focus:bg-black focus:ring-1 focus:ring-qt-gold focus:border-qt-gold transition-all outline-none text-white font-medium placeholder-neutral-700"
                                placeholder="Enter your Client ID"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                disabled={isLoading}
                            />
                        </div>

                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <label className="block text-xs font-bold tracking-wider text-neutral-400 uppercase" htmlFor="password">
                                    Password
                                </label>
                            </div>
                            <input
                                id="password"
                                type="password"
                                required
                                className="w-full h-12 px-4 rounded-sm border border-white/5 bg-qt-matte focus:bg-black focus:ring-1 focus:ring-qt-gold focus:border-qt-gold transition-all outline-none text-white font-medium placeholder-neutral-700 tracking-widest"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                disabled={isLoading}
                            />
                        </div>

                        <button
                            type="submit"
                            className="w-full h-12 mt-4 text-sm font-bold tracking-widest uppercase bg-qt-gold hover:bg-qt-goldBright text-black rounded-sm transition-all duration-300 disabled:opacity-50"
                            disabled={isLoading}
                        >
                            {isLoading ? "Authenticating..." : "Sign In"}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handle2FASubmit} className="space-y-6 animate-fade-in relative">
                        <div className="text-center mb-6">
                            <h2 className="text-xl font-serif text-white mb-2">Two-Factor Authentication</h2>
                            <p className="text-sm text-neutral-400">Please enter the 6-digit code sent to your registered device.</p>
                        </div>

                        <div>
                            <label className="block text-xs font-bold tracking-wider text-neutral-400 uppercase mb-2 text-center" htmlFor="2fa">
                                Authentication Code
                            </label>
                            <input
                                id="2fa"
                                type="text"
                                required
                                maxLength={6}
                                className="w-full h-14 px-4 rounded-sm border border-white/5 bg-qt-matte focus:bg-black focus:ring-1 focus:ring-qt-gold focus:border-qt-gold transition-all outline-none text-white font-mono text-xl tracking-[0.5em] text-center"
                                placeholder="000000"
                                value={twoFactorCode}
                                onChange={(e) => setTwoFactorCode(e.target.value.replace(/\D/g, ''))}
                                disabled={isLoading}
                                autoFocus
                            />
                        </div>

                        <button
                            type="submit"
                            className="w-full h-12 mt-4 text-sm font-bold tracking-widest uppercase bg-qt-gold hover:bg-qt-goldBright text-black rounded-sm transition-all duration-300 disabled:opacity-50"
                            disabled={isLoading}
                        >
                            {isLoading ? "Verifying..." : "Verify & Access"}
                        </button>

                        <div className="text-center mt-6">
                            <button
                                type="button"
                                onClick={() => setStep("credentials")}
                                className="text-xs text-neutral-500 hover:text-white transition-colors uppercase tracking-widest"
                                disabled={isLoading}
                            >
                                Cancel
                            </button>
                        </div>
                        <div className="text-center mt-4">
                            <button
                                type="button"
                                onClick={requestOtp}
                                disabled={isLoading || resendCooldown > 0}
                                className="text-xs font-bold uppercase tracking-widest text-neutral-500 hover:text-white transition-colors disabled:opacity-50"
                            >
                                {resendCooldown > 0 ? `Resend OTP (${resendCooldown}s)` : "Resend OTP"}
                            </button>
                        </div>
                    </form>
                )}

                <div className="mt-10 pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between text-xs text-neutral-500 gap-4">
                    <div className="flex items-center gap-2">
                        <Icons.shield className="w-4 h-4" />
                        <span>SSL Secured Connection</span>
                    </div>
                    <Link href="#" className="hover:text-qt-gold transition-colors">
                        Security & Privacy
                    </Link>
                </div>
            </div>

            <div className="mt-8 text-neutral-600 text-xs text-center max-w-lg">
                <p>This is a secure private portal. Unauthorized access is strictly prohibited. Activity is monitored and logged.</p>
            </div>
        </div>
    );
}
