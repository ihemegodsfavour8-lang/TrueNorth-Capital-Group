"use client";

import { useState, useEffect } from "react";
import { signIn, signOut, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Icons } from "@/components/ui/icons";
import { APP_NAME } from "@/lib/branding";

const normalizeEmail = (value: string) => value.toLowerCase().trim();

export default function AdminLoginPage() {
    const router = useRouter();
    const { status } = useSession();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [step, setStep] = useState<"credentials" | "2fa">("credentials");
    const [twoFactorCode, setTwoFactorCode] = useState("");

    const [error, setError] = useState("");
    const [otpFeedback, setOtpFeedback] = useState<{
        kind: "success" | "error" | "info";
        message: string;
    } | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [resendCooldown, setResendCooldown] = useState(0);

    useEffect(() => {
        if (status !== "authenticated") return;
        void (async () => {
            try {
                const res = await fetch("/api/user/me");
                const user = await res.json();
                if (user?.role === "admin") {
                    router.replace("/admin");
                } else {
                    router.replace("/dashboard");
                }
            } catch {
                router.replace("/dashboard");
            }
        })();
    }, [status, router]);

    useEffect(() => {
        const tick = setInterval(() => {
            setResendCooldown((s) => (s > 0 ? s - 1 : 0));
        }, 1000);
        return () => clearInterval(tick);
    }, []);

    const requestOtp = async (opts?: { manual?: boolean }): Promise<boolean> => {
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
                const retryAfter = Number(data?.retryAfterSeconds || 30);
                setResendCooldown(retryAfter > 0 ? retryAfter : 30);
                setOtpFeedback({
                    kind: "info",
                    message: data?.message || `Please wait ${retryAfter}s before requesting another code.`,
                });
                return false;
            }
            if (!res.ok) {
                throw new Error(data?.message || "Authentication failed");
            }

            if (data?.otp) {
                alert(`DEV OTP: ${data.otp}`);
            }
            const cooldown = Number(data?.cooldownSeconds || 30);
            setResendCooldown(cooldown > 0 ? cooldown : 30);
            setOtpFeedback({
                kind: "success",
                message: opts?.manual
                    ? "A new verification code has been sent to your email. Please check your spam or junk folder if the code seems to be missing"
                    : "A verification code has been sent to your email. Please check your spam or junk folder if the code seems to be missing",
            });
            return true;
        } catch (err) {
            const msg = err instanceof Error ? err.message : "Authentication failed";
            setOtpFeedback({ kind: "error", message: msg });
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
                throw new Error(verifyData?.message || "Invalid verification code");
            }

            const result = await signIn("credentials", {
                email: normalizedEmail,
                password,
                redirect: false,
            });
            if (result?.error) {
                throw new Error("Authentication failed");
            }

            const meRes = await fetch("/api/user/me");
            const me = await meRes.json().catch(() => ({}));

            if (me?.role !== "admin") {
                await signOut({ redirect: false });
                setStep("credentials");
                setTwoFactorCode("");
                setError(
                    "This portal is for administrators only. If you are a client, please use the client login."
                );
                return;
            }

            router.replace("/admin");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Authentication failed");
            setStep("credentials");
            setTwoFactorCode("");
        } finally {
            setIsLoading(false);
        }
    };

    if (status === "loading" || status === "authenticated") {
        return (
            <div className="min-h-screen bg-qt-matte flex items-center justify-center">
                <Icons.logo className="h-10 text-qt-gold animate-pulse" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-qt-matte flex flex-col justify-center items-center p-4 font-sans text-neutral-200">
            <div className="mb-10 flex flex-col items-center gap-2">
                <div className="flex items-center gap-2">
                    <Icons.logo className="h-8 text-qt-gold" />
                    <span className="font-serif text-sm tracking-[0.08em] text-white sm:text-base">
                        {APP_NAME}
                    </span>
                </div>
                <span className="text-[10px] uppercase tracking-[0.3em] text-neutral-500 font-bold">
                    Admin Portal
                </span>
            </div>

            <div className="w-full max-w-md bg-qt-dark rounded-sm p-8 lg:p-12 shadow-soft border-t-2 border-red-800/40 relative overflow-hidden animate-fade-in">
                <div className="text-center mb-10">
                    <div className="inline-flex items-center gap-2 justify-center mb-4">
                        <Icons.shield className="w-4 h-4 text-red-400" />
                        <span className="text-[10px] uppercase tracking-[0.2em] text-red-400 font-bold">
                            Restricted — Authorised Personnel Only
                        </span>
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
                    <form onSubmit={handleCredentialsSubmit} className="space-y-6">
                        <div>
                            <label
                                className="block text-xs font-bold tracking-wider text-neutral-400 uppercase mb-2"
                                htmlFor="admin-email"
                            >
                                Admin Email
                            </label>
                            <input
                                id="admin-email"
                                type="email"
                                required
                                autoComplete="email"
                                className="w-full h-12 px-4 rounded-sm border border-white/5 bg-qt-matte focus:bg-black focus:ring-1 focus:ring-red-700 focus:border-red-700 transition-all outline-none text-white font-medium placeholder-neutral-700"
                                placeholder="admin@company.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                disabled={isLoading}
                            />
                        </div>

                        <div>
                            <label
                                className="block text-xs font-bold tracking-wider text-neutral-400 uppercase mb-2"
                                htmlFor="admin-password"
                            >
                                Password
                            </label>
                            <input
                                id="admin-password"
                                type="password"
                                required
                                autoComplete="current-password"
                                className="w-full h-12 px-4 rounded-sm border border-white/5 bg-qt-matte focus:bg-black focus:ring-1 focus:ring-red-700 focus:border-red-700 transition-all outline-none text-white font-medium placeholder-neutral-700 tracking-widest"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                disabled={isLoading}
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn-danger mt-4 w-full"
                            disabled={isLoading}
                        >
                            {isLoading ? "Authenticating..." : "Continue"}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handle2FASubmit} className="space-y-6 animate-fade-in">
                        <div className="text-center mb-6">
                            <h2 className="text-xl font-serif text-white mb-2">
                                Two-Factor Verification
                            </h2>
                            <p className="text-sm text-neutral-400">
                                Enter the 6-digit code sent to your registered admin email.
                            </p>
                        </div>

                        <div>
                            <label
                                className="block text-xs font-bold tracking-wider text-neutral-400 uppercase mb-2 text-center"
                                htmlFor="admin-2fa"
                            >
                                Authentication Code
                            </label>
                            <input
                                id="admin-2fa"
                                type="text"
                                required
                                maxLength={6}
                                className="w-full h-14 px-4 rounded-sm border border-white/5 bg-qt-matte focus:bg-black focus:ring-1 focus:ring-red-700 focus:border-red-700 transition-all outline-none text-white font-mono text-xl tracking-[0.5em] text-center"
                                placeholder="000000"
                                value={twoFactorCode}
                                onChange={(e) =>
                                    setTwoFactorCode(e.target.value.replace(/\D/g, ""))
                                }
                                disabled={isLoading}
                                autoFocus
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn-danger mt-4 w-full"
                            disabled={isLoading}
                        >
                            {isLoading ? "Verifying..." : "Verify & Access Console"}
                        </button>

                        <div className="flex items-center justify-between mt-6">
                            <button
                                type="button"
                                onClick={() => {
                                    setStep("credentials");
                                    setTwoFactorCode("");
                                    setOtpFeedback(null);
                                    setError("");
                                }}
                                className="text-xs text-neutral-500 hover:text-white transition-colors uppercase tracking-widest"
                                disabled={isLoading}
                            >
                                Back
                            </button>
                            <button
                                type="button"
                                onClick={() => void requestOtp({ manual: true })}
                                disabled={isLoading || resendCooldown > 0}
                                className="text-xs font-bold uppercase tracking-widest text-neutral-500 hover:text-white transition-colors disabled:opacity-50"
                            >
                                {resendCooldown > 0
                                    ? `Resend (${resendCooldown}s)`
                                    : "Resend Code"}
                            </button>
                        </div>
                    </form>
                )}

                <div className="mt-10 pt-6 border-t border-white/5 flex items-center justify-center gap-2 text-xs text-neutral-600">
                    <Icons.lock className="w-3 h-3" />
                    <span>All admin access is logged and monitored</span>
                </div>
            </div>

            <div className="mt-6 text-neutral-700 text-xs text-center max-w-sm">
                <p>
                    Not an admin?{" "}
                    <a href="/login" className="text-neutral-500 hover:text-neutral-300 transition-colors underline underline-offset-2">
                        Client login
                    </a>
                </p>
            </div>
        </div>
    );
}
