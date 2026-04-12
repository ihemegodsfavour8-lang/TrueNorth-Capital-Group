"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Icons } from "@/components/ui/icons";
import { APP_NAME } from "@/lib/branding";

const normalizeEmail = (value: string) => value.toLowerCase().trim();

export default function ForgotPasswordPage() {
    const router = useRouter();

    const [step, setStep] = useState<"request" | "reset">("request");
    const [email, setEmail] = useState("");
    const [code, setCode] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [resendCooldown, setResendCooldown] = useState(0);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    useState(() => {
        const timer = setInterval(() => {
            setResendCooldown((s) => (s > 0 ? s - 1 : 0));
        }, 1000);
        return () => clearInterval(timer);
    });

    const requestResetCode = async () => {
        setIsLoading(true);
        setError("");
        setMessage("");

        try {
            const res = await fetch("/api/auth/forgot-password/request", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: normalizeEmail(email) }),
            });

            const data = await res.json().catch(() => ({}));

            if (res.status === 429) {
                const retryAfterSeconds = Number(data?.retryAfterSeconds || 30);
                setResendCooldown(retryAfterSeconds);
                setError(data?.message || `Please wait ${retryAfterSeconds} seconds before requesting another code.`);
                return;
            }

            if (!res.ok) {
                throw new Error(data.message || "Failed to send reset code.");
            }

            if (data?.otp) {
                alert(`DEV RESET OTP: ${data.otp}`);
            }

            setResendCooldown(Number(data?.cooldownSeconds || 30));
            setMessage(data.message || "If an account exists for that email, a reset code has been sent.");
            setStep("reset");
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Failed to send reset code.");
        } finally {
            setIsLoading(false);
        }
    };

    const resetPassword = async () => {
        setIsLoading(true);
        setError("");
        setMessage("");

        try {
            const res = await fetch("/api/auth/forgot-password/reset", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: normalizeEmail(email),
                    code,
                    newPassword,
                    confirmPassword,
                }),
            });

            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(data.message || "Failed to reset password.");
            }

            setMessage(data.message || "Password reset successfully.");
            setTimeout(() => {
                router.replace(`/login?email=${encodeURIComponent(normalizeEmail(email))}`);
            }, 1200);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Failed to reset password.");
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

            <div className="w-full max-w-md bg-qt-dark rounded-sm p-8 lg:p-12 shadow-soft border-t border-qt-gold/20 relative overflow-hidden animate-fade-in">
                <div className="text-center mb-10">
                    <div className="inline-flex items-center gap-2 justify-center mb-4">
                        <Icons.lock className="w-4 h-4 text-qt-gold" />
                        <span className="text-[10px] uppercase tracking-[0.2em] text-qt-gold font-bold">
                            Password Recovery
                        </span>
                    </div>
                </div>

                {error ? (
                    <div className="bg-red-900/10 text-red-400 p-4 rounded-sm text-sm font-medium mb-6 border border-red-900/30 flex items-center gap-3">
                        <Icons.info className="w-4 h-4 flex-shrink-0" />
                        {error}
                    </div>
                ) : null}

                {message ? (
                    <div className="bg-green-900/10 text-green-300 p-4 rounded-sm text-sm font-medium mb-6 border border-green-700/40">
                        {message}
                    </div>
                ) : null}

                {step === "request" ? (
                    <div className="space-y-6">
                        <div>
                            <label className="block text-xs font-bold tracking-wider text-neutral-400 uppercase mb-2">
                                Email Address
                            </label>
                            <input
                                type="email"
                                required
                                className="w-full h-12 px-4 rounded-sm border border-white/5 bg-qt-matte focus:bg-black focus:ring-1 focus:ring-qt-gold focus:border-qt-gold transition-all outline-none text-white"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                disabled={isLoading}
                            />
                        </div>

                        <button
                            type="button"
                            onClick={requestResetCode}
                            className="btn-primary w-full"
                            disabled={isLoading || !email.trim()}
                        >
                            {isLoading ? "Sending..." : "Send Reset Code"}
                        </button>
                    </div>
                ) : (
                    <div className="space-y-6">
                        <div>
                            <label className="block text-xs font-bold tracking-wider text-neutral-400 uppercase mb-2">
                                Verification Code
                            </label>
                            <input
                                type="text"
                                maxLength={6}
                                className="w-full h-12 px-4 rounded-sm border border-white/5 bg-qt-matte focus:bg-black focus:ring-1 focus:ring-qt-gold focus:border-qt-gold transition-all outline-none text-white font-mono tracking-[0.35em] text-center"
                                placeholder="000000"
                                value={code}
                                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                                disabled={isLoading}
                            />
                        </div>

                        <div>
    <label className="block text-xs font-bold tracking-wider text-neutral-400 uppercase mb-2">
        New Password
    </label>
    <div className="relative">
        <input
            type={showNewPassword ? "text" : "password"}
            className="w-full h-12 px-4 pr-12 rounded-sm border border-white/5 bg-qt-matte focus:bg-black focus:ring-1 focus:ring-qt-gold focus:border-qt-gold transition-all outline-none text-white"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            disabled={isLoading}
        />
        <button
            type="button"
            onClick={() => setShowNewPassword((prev) => !prev)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-qt-gold transition-colors"
            disabled={isLoading}
        >
            {showNewPassword ? (
                <Icons.eyeOff className="w-5 h-5" />
            ) : (
                <Icons.eye className="w-5 h-5" />
            )}
        </button>
    </div>
</div>

<div>
    <label className="block text-xs font-bold tracking-wider text-neutral-400 uppercase mb-2">
        Confirm New Password
    </label>
    <div className="relative">
        <input
            type={showConfirmPassword ? "text" : "password"}
            className="w-full h-12 px-4 pr-12 rounded-sm border border-white/5 bg-qt-matte focus:bg-black focus:ring-1 focus:ring-qt-gold focus:border-qt-gold transition-all outline-none text-white"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            disabled={isLoading}
        />
        <button
            type="button"
            onClick={() => setShowConfirmPassword((prev) => !prev)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-qt-gold transition-colors"
            disabled={isLoading}
        >
            {showConfirmPassword ? (
                <Icons.eyeOff className="w-5 h-5" />
            ) : (
                <Icons.eye className="w-5 h-5" />
            )}
        </button>
    </div>
</div>

                        <button
                            type="button"
                            onClick={resetPassword}
                            className="btn-primary w-full"
                            disabled={isLoading || !email || !code || !newPassword || !confirmPassword}
                        >
                            {isLoading ? "Resetting..." : "Reset Password"}
                        </button>

                        <div className="text-center">
                            <button
                                type="button"
                                onClick={requestResetCode}
                                disabled={isLoading || resendCooldown > 0}
                                className="text-xs font-bold uppercase tracking-widest text-neutral-500 hover:text-white transition-colors disabled:opacity-50"
                            >
                                {resendCooldown > 0 ? `Resend Code (${resendCooldown}s)` : "Resend Code"}
                            </button>
                        </div>
                    </div>
                )}

                <div className="mt-8 text-center">
                    <Link href="/login" className="text-xs uppercase tracking-widest text-neutral-500 hover:text-white transition-colors">
                        Back to Login
                    </Link>
                </div>
            </div>
        </div>
    );
}