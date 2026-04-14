"use client";

import { useState } from "react";
import { signIn, useSession } from "next-auth/react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Icons } from "@/components/ui/icons";
import { APP_NAME } from "@/lib/branding";

const normalizeEmail = (value: string) => value.toLowerCase().trim();

export default function LoginPage() {
    const router = useRouter();
    const { status } = useSession();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [otpFeedback, setOtpFeedback] = useState<{ kind: "success" | "error" | "info"; message: string } | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [resendCooldown, setResendCooldown] = useState(0);
    const [showAdminChoice, setShowAdminChoice] = useState(false);
    const [adminDisplayName, setAdminDisplayName] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        if (status !== "authenticated") return;
        void fetch("/api/user/me")
            .then((r) => r.json())
            .then((user) => {
                if (user?.role === "admin") {
                    setAdminDisplayName(String(user?.name || user?.email || "Admin"));
                    setShowAdminChoice(true);
                } else {
                    router.replace("/dashboard");
                }
            })
            .catch(() => router.replace("/dashboard"));
    }, [status, router]);

    useEffect(() => {
        if (email) return;
        const prefill = new URLSearchParams(window.location.search).get("email");
        if (prefill) setEmail(normalizeEmail(prefill));
    }, [email]);

    useEffect(() => {
        const tick = setInterval(() => {
            setResendCooldown((s) => (s > 0 ? s - 1 : 0));
        }, 1000);
        return () => clearInterval(tick);
    }, []);

    const [step, setStep] = useState<"credentials" | "2fa">("credentials");
    const [twoFactorCode, setTwoFactorCode] = useState("");

    const requestOtp = async (opts?: { manual?: boolean }) => {
        const manual = Boolean(opts?.manual);
        setIsLoading(true);
        setError("");
        setOtpFeedback(null);

        try {
            const normalizedEmail = normalizeEmail(email);
            const res = await fetch("/api/auth/request-otp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: normalizedEmail, password }),
            });
            const data = await res.json().catch(() => ({}));
            if (res.status === 429) {
                const retryAfterSeconds = Number(data?.retryAfterSeconds || 30);
                setResendCooldown(retryAfterSeconds > 0 ? retryAfterSeconds : 30);
                setOtpFeedback({
                    kind: "info",
                    message:
                        data?.message ||
                        `Please wait ${retryAfterSeconds} seconds before requesting another code.`,
                });
                return false;
            }
            if (!res.ok) {
                throw new Error(data.message || "Authentication failed");
            }

           

            const cooldownSeconds = Number(data?.cooldownSeconds || 30);
            setResendCooldown(cooldownSeconds > 0 ? cooldownSeconds : 30);
            setOtpFeedback({
                kind: "success",
                message: manual
                    ? "A new verification code has been sent to your email. Please check your spam or junk folder if the code seems to be missing"
                    : "A verification code has been sent to your email. Please check your spam or junk folder if the code seems to be missing",
            });
            return true;
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : "Authentication failed";
            setOtpFeedback({ kind: "error", message });
            return false;
        } finally {
            setIsLoading(false);
        }
    };

    const handleCredentialsSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const ok = await requestOtp({ manual: true });
        if (ok) setStep("2fa");
    };

    const handle2FASubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");
        setOtpFeedback(null);

        try {
            const normalizedEmail = normalizeEmail(email);
            const verifyRes = await fetch("/api/auth/verify-otp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: normalizedEmail, code: twoFactorCode }),
            });
            const verifyData = await verifyRes.json().catch(() => ({}));
            if (!verifyRes.ok) {
                throw new Error(verifyData.message || "Invalid verification code");
            }

            const res = await signIn("credentials", {
                email: normalizedEmail,
                password,
                redirect: false,
            });

            if (res?.error) {
                throw new Error("Authentication failed");
            }

            const meRes = await fetch("/api/user/me");
            const me = await meRes.json().catch(() => ({}));
            if (me?.role === "admin") {
                setAdminDisplayName(String(me?.name || me?.email || "Admin"));
                setShowAdminChoice(true);
            } else {
                router.replace("/dashboard");
            }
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
            <Link href="/" className="mb-10 flex items-center justify-center">
                <div className="flex items-center gap-2">
                    <Icons.logo className="h-8 text-qt-gold" />
                </div>
            </Link>

            <div className="relative w-full max-w-md overflow-hidden rounded-sm border border-white/8 border-t-qt-gold/35 bg-qt-dark p-8 shadow-[0_24px_80px_-40px_rgba(0,0,0,0.85)] lg:p-12 animate-in fade-in zoom-in-[0.99] slide-in-from-bottom-4 duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none motion-reduce:duration-0">
                <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(580px_circle_at_18%_-8%,rgba(255,209,102,0.09),transparent_62%)]"
                />
                <div className="relative">
                <div className="text-center mb-10">
                    <div className="inline-flex items-center gap-2 justify-center mb-4">
                        <Icons.lock className="w-4 h-4 text-qt-gold" />
                        <span className="text-[10px] uppercase tracking-[0.2em] text-qt-gold font-bold">Secure Access</span>
                    </div>
                </div>

                {error && (
                    <div className="bg-red-900/10 text-red-400 p-4 rounded-sm text-sm font-medium mb-6 border border-red-900/30 flex items-center gap-3">
                        <Icons.info className="w-4 h-4 flex-shrink-0" />
                        {error}
                    </div>
                )}

                {otpFeedback && (
                    <div
                        className={`p-4 rounded-sm text-sm font-medium mb-6 border ${otpFeedback.kind === "success"
                                ? "bg-green-900/10 text-green-300 border-green-700/40"
                                : otpFeedback.kind === "info"
                                    ? "bg-blue-900/10 text-blue-300 border-blue-700/40"
                                    : "bg-red-900/10 text-red-400 border-red-900/30"
                            }`}
                    >
                        {otpFeedback.message}
                    </div>
                )}

                {step === "credentials" ? (
                    <>
                        <form onSubmit={handleCredentialsSubmit} className="space-y-6">
                            <div>
                                <label className="block text-xs font-bold tracking-wider text-neutral-400 uppercase mb-2" htmlFor="email">
                                    Email Address
                                </label>
                                <input
                                    id="email"
                                    type="email"
                                    required
                                    autoComplete="email"
                                    className="w-full h-12 px-4 rounded-sm border border-white/5 bg-qt-matte focus:bg-black focus:ring-1 focus:ring-qt-gold focus:border-qt-gold transition-all outline-none text-white font-medium placeholder-neutral-700"
                                    placeholder="you@example.com"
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
                                <div className="relative">
                                    <input
                                        id="password"
                                        type={showPassword ? "text" : "password"}
                                        required
                                        className="w-full h-12 px-4 pr-12 rounded-sm border border-white/5 bg-qt-matte focus:bg-black focus:ring-1 focus:ring-qt-gold focus:border-qt-gold transition-all outline-none text-white font-medium placeholder-neutral-700 tracking-widest"
                                        placeholder="••••••••"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        disabled={isLoading}
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-qt-gold  transition"
                                    >
                                        {showPassword ? (
                                            <Icons.eyeOff className="w-5 h-5" />
                                        ) : (
                                            <Icons.eye className="w-5 h-5" />
                                        )}
                                    </button>
                                </div>
                                <div className="flex justify-end items-center mt-2">
                                    <Link
                                        href="/forgot-password"
                                        className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 hover:text-qt-gold transition-colors"
                                    >
                                        Forgot Password?
                                    </Link>
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="btn-primary mt-4 w-full"
                                disabled={isLoading}
                            >
                                {isLoading ? "Authenticating..." : "Sign In"}
                            </button>
                        </form>

                        <div className="mt-6 rounded-lg border border-white/10 bg-white/[0.03] px-4 py-4 text-center text-sm text-neutral-400">
                            New to {APP_NAME}?{" "}
                            <Link href="/signup" className="font-semibold text-qt-gold transition-colors hover:text-white">
                                Create an account
                            </Link>
                        </div>
                    </>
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
                            className="btn-primary mt-4 w-full"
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
                                onClick={() => {
                                    void requestOtp({ manual: true });
                                }}
                                disabled={isLoading || resendCooldown > 0}
                                className="text-xs font-bold uppercase tracking-widest text-neutral-500 hover:text-white transition-colors disabled:opacity-50"
                            >
                                {isLoading
                                    ? "Sending..."
                                    : resendCooldown > 0
                                        ? `Resend OTP (${resendCooldown}s)`
                                        : otpFeedback?.kind === "error"
                                            ? "Retry OTP Send"
                                            : "Resend OTP"}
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
            </div>

            <div className="mt-8 text-neutral-600 text-xs text-center max-w-lg">
                <p>This is a secure private portal. Unauthorized access is strictly prohibited. Activity is monitored and logged.</p>
            </div>

            {showAdminChoice ? (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-gradient-to-b from-qt-dark to-qt-matte p-6 shadow-glass">
                        <div className="mb-6 flex items-center gap-3 border-b border-white/10 pb-4">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-qt-gold/30 bg-qt-gold/10 text-qt-gold">
                                <Icons.shield className="h-5 w-5" />
                            </div>
                            <div>
                                <h2 className="font-serif text-xl text-white">Choose Dashboard</h2>
                                <p className="text-xs uppercase tracking-widest text-neutral-500">
                                    Signed in as {adminDisplayName}
                                </p>
                            </div>
                        </div>

                        <p className="mb-6 text-sm leading-relaxed text-neutral-300">
                            This account has admin access. Where would you like to go?
                        </p>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <button
                                type="button"
                                onClick={() => {
                                    setShowAdminChoice(false);
                                    router.replace("/admin");
                                }}
                                className="btn-primary w-full"
                            >
                                Admin Dashboard
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setShowAdminChoice(false);
                                    router.replace("/dashboard");
                                }}
                                className="btn-secondary w-full"
                            >
                                User Dashboard
                            </button>
                        </div>
                    </div>
                </div>
            ) : null}
        </div>
    );
}
