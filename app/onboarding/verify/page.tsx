"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { Icons } from "@/components/ui/icons";
import { APP_NAME, STORAGE_KEYS } from "@/lib/branding";

type OtpFeedbackKind = "success" | "error" | "info";
const normalizeEmail = (value: string) => value.toLowerCase().trim();

export default function OnboardingVerifyPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [code, setCode] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [resendCooldown, setResendCooldown] = useState(0);
    const [devOtp, setDevOtp] = useState<string | null>(null);
    const [otpRequested, setOtpRequested] = useState(false);
    const [otpFeedback, setOtpFeedback] = useState<{ kind: OtpFeedbackKind; message: string } | null>(null);
    const [otpRequestState, setOtpRequestState] = useState<"idle" | "success" | "error" | "cooldown">("idle");

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        setEmail(normalizeEmail(params.get("email") || ""));
        try {
            let fallbackKey: string | null = null;
            for (let i = 0; i < sessionStorage.length; i += 1) {
                const key = sessionStorage.key(i);
                if (key?.endsWith(":onboardingCredentials")) {
                    fallbackKey = key;
                    break;
                }
            }
            const raw =
                sessionStorage.getItem(STORAGE_KEYS.onboardingCredentials) ??
                (fallbackKey ? sessionStorage.getItem(fallbackKey) : null);
            if (raw) {
                const parsed = JSON.parse(raw) as { email?: string; password?: string };
                if (!params.get("email") && parsed?.email) setEmail(normalizeEmail(parsed.email));
                if (parsed?.password) setPassword(parsed.password);
            }
        } catch {
            return;
        }
    }, []);

    useEffect(() => {
        const tick = setInterval(() => {
            setResendCooldown((s) => (s > 0 ? s - 1 : 0));
        }, 1000);
        return () => clearInterval(tick);
    }, []);

    const requestOtp = useCallback(async (opts?: { manual?: boolean }) => {
        const manual = Boolean(opts?.manual);
        if (!email || !password) {
            if (manual) {
                setOtpFeedback({
                    kind: "error",
                    message: "Email and password are required before requesting a verification code.",
                });
                setOtpRequestState("error");
            }
            return false;
        }
        const normalizedEmail = normalizeEmail(email);
        setError("");
        setOtpFeedback(null);
        setDevOtp(null);
        setIsLoading(true);
        try {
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
                setOtpRequestState("cooldown");
                return false;
            }
            if (!res.ok) throw new Error(data.message || "Failed to send OTP");
            if (data?.otp) {
                setDevOtp(String(data.otp));
            }
            const cooldownSeconds = Number(data?.cooldownSeconds || 30);
            setResendCooldown(cooldownSeconds > 0 ? cooldownSeconds : 30);
            setOtpRequested(true);
            sessionStorage.setItem(
                STORAGE_KEYS.onboardingCredentials,
                JSON.stringify({ email: normalizedEmail, password })
            );
            setOtpFeedback({
                kind: "success",
                message: manual
                    ? "A new verification code has been sent to your email. Please check your spam or junk folder if the code seems to be missing"
                    : "A verification code has been sent to your email. Please check your spam or junk folder if the code seems to be missing",
            });
            setOtpRequestState("success");
            return true;
        } catch (err: unknown) {
            setOtpFeedback({
                kind: "error",
                message: err instanceof Error ? err.message : "Failed to send OTP",
            });
            setOtpRequestState("error");
            return false;
        } finally {
            setIsLoading(false);
        }
    }, [email, password]);

    useEffect(() => {
        requestOtp();
    }, [requestOtp]);

    const handleVerify = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");

        try {
            const normalizedEmail = normalizeEmail(email);
            if (!otpRequested) {
                throw new Error("Please request an OTP first.");
            }
            const verifyRes = await fetch("/api/auth/verify-otp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: normalizedEmail, code }),
            });
            const verifyData = await verifyRes.json().catch(() => ({}));
            if (!verifyRes.ok) throw new Error(verifyData.message || "Invalid OTP");

            const res = await signIn("credentials", { email: normalizedEmail, password, redirect: false });
            if (res?.error) throw new Error("Authentication failed");

            router.push("/onboarding/kyc");
            router.refresh();
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Verification failed");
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
                <section className="w-full max-w-xl rounded-2xl border border-white/15 bg-gradient-to-br from-[#102654]/85 via-[#0C214C]/82 to-[#081733]/88 p-8 shadow-[0_30px_90px_-45px_rgba(0,0,0,0.85)] backdrop-blur-xl sm:p-10 lg:p-12">
                    <div className="mb-7 text-center">
                        <div className="inline-flex items-center gap-2 rounded-full border border-qt-gold/35 bg-qt-gold/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-qt-gold">
                            <Icons.lock className="h-3.5 w-3.5" />
                            Identity Check
                        </div>
                        <h1 className="mt-4 font-serif text-3xl tracking-[0.1em] uppercase text-white">OTP Verification</h1>
                        <p className="mt-3 text-sm text-neutral-300">
                            Enter the 6-digit code sent to your registered email to continue onboarding.
                        </p>
                    </div>

                    {error && (
                        <div className="mb-6 rounded-lg border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300">
                            {error}
                        </div>
                    )}

                    {otpFeedback && (
                        <div
                            className={`mb-6 rounded-lg border p-4 text-sm ${otpFeedback.kind === "success"
                                    ? "border-green-500/40 bg-green-500/10 text-green-200"
                                    : otpFeedback.kind === "info"
                                        ? "border-blue-400/40 bg-blue-500/10 text-blue-200"
                                        : "border-red-500/40 bg-red-500/10 text-red-300"
                                }`}
                        >
                            {otpFeedback.message}
                        </div>
                    )}

                    {devOtp && (
                        <div className="mb-6 rounded-lg border border-qt-gold/40 bg-qt-gold/10 p-4 text-sm text-qt-gold">
                            DEV OTP: <span className="font-mono font-bold">{devOtp}</span>
                        </div>
                    )}

                    {!email || !password ? (
                        <form
                            onSubmit={async (e) => {
                                e.preventDefault();
                                await requestOtp({ manual: true });
                            }}
                            className="space-y-6"
                        >
                            <div>
                                <label className="mb-2 block text-xs font-bold uppercase tracking-[0.16em] text-neutral-400">
                                    Email
                                </label>
                                <input
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="h-12 w-full rounded-md border border-white/15 bg-black/25 px-4 text-white outline-none transition-all focus:border-qt-gold focus:ring-1 focus:ring-qt-gold"
                                    disabled={isLoading}
                                    required
                                    type="email"
                                />
                            </div>
                            <div>
                                <label className="mb-2 block text-xs font-bold uppercase tracking-[0.16em] text-neutral-400">
                                    Password
                                </label>
                                <input
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="h-12 w-full rounded-md border border-white/15 bg-black/25 px-4 text-white outline-none transition-all focus:border-qt-gold focus:ring-1 focus:ring-qt-gold"
                                    disabled={isLoading}
                                    required
                                    type="password"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="btn-primary w-full"
                            >
                                {isLoading ? "Sending..." : "Send OTP"}
                            </button>
                        </form>
                    ) : (
                        <>
                            <form onSubmit={handleVerify} className="space-y-6">
                                <div>
                                    <label className="mb-2 block text-center text-xs font-bold uppercase tracking-[0.16em] text-neutral-400">
                                        Verification Code
                                    </label>
                                    <input
                                        value={code}
                                        onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                                        className="h-14 w-full rounded-md border border-white/15 bg-black/25 px-4 text-center font-mono text-xl tracking-[0.5em] text-white outline-none transition-all focus:border-qt-gold focus:ring-1 focus:ring-qt-gold"
                                        placeholder="000000"
                                        maxLength={6}
                                        disabled={isLoading}
                                        autoFocus
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={isLoading || code.length !== 6}
                                    className="btn-primary w-full"
                                >
                                    {isLoading ? "Verifying..." : "Verify"}
                                </button>
                            </form>

                            <div className="mt-6 text-center">
                                <button
                                    type="button"
                                    onClick={() => {
                                        void requestOtp({ manual: true });
                                    }}
                                    disabled={isLoading || resendCooldown > 0}
                                    className="text-xs font-bold uppercase tracking-[0.16em] text-neutral-300 transition-colors hover:text-white disabled:opacity-50"
                                >
                                    {isLoading
                                        ? "Sending..."
                                        : resendCooldown > 0
                                            ? `Resend OTP (${resendCooldown}s)`
                                            : otpRequestState === "error"
                                                ? "Retry OTP Send"
                                                : "Resend OTP"}
                                </button>
                                <p className="mt-3 text-xs leading-relaxed text-neutral-400">
                                    If the code does not arrive within a few minutes, please check your Junk or Spam
                                    folder and ensure emails from {APP_NAME} are marked as safe.
                                </p>
                            </div>
                        </>
                    )}
                </section>
            </main>
        </div>
    );
}
