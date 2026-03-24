"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Icons } from "@/components/ui/icons";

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

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        setEmail(params.get("email") || "");
        try {
            const raw = sessionStorage.getItem("trustvest:onboardingCredentials");
            if (raw) {
                const parsed = JSON.parse(raw) as { email?: string; password?: string };
                if (!params.get("email") && parsed?.email) setEmail(parsed.email);
                if (parsed?.password) setPassword(parsed.password);
            }
        } catch {
            // ignore
        }
    }, []);

    useEffect(() => {
        const tick = setInterval(() => {
            setResendCooldown((s) => (s > 0 ? s - 1 : 0));
        }, 1000);
        return () => clearInterval(tick);
    }, []);

    const requestOtp = useCallback(async () => {
        if (!email || !password) return false;
        setError("");
        setDevOtp(null);
        setIsLoading(true);
        try {
            const res = await fetch("/api/auth/request-otp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.message || "Failed to send OTP");
            if (data?.otp) {
                setDevOtp(String(data.otp));
            }
            setResendCooldown(30);
            setOtpRequested(true);
            sessionStorage.setItem(
                "trustvest:onboardingCredentials",
                JSON.stringify({ email, password })
            );
            return true;
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Failed to send OTP");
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
            if (!otpRequested) {
                throw new Error("Please request an OTP first.");
            }
            const verifyRes = await fetch("/api/auth/verify-otp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, code }),
            });
            const verifyData = await verifyRes.json().catch(() => ({}));
            if (!verifyRes.ok) throw new Error(verifyData.message || "Invalid OTP");

            const res = await signIn("credentials", { email, password, redirect: false });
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
        <div className="min-h-screen bg-qt-matte text-white flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-qt-dark/50 border border-white/10 rounded-lg p-10">
                <div className="text-center mb-8">
                    <Icons.lock className="w-6 h-6 text-qt-gold mx-auto mb-3" />
                    <h1 className="text-2xl font-serif tracking-widest uppercase">OTP Verification</h1>
                    <p className="text-sm text-neutral-400 mt-2">Enter the code sent to your email.</p>
                </div>

                {error && (
                    <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-md text-red-400 text-sm">
                        {error}
                    </div>
                )}

                {devOtp && (
                    <div className="mb-6 p-4 bg-qt-gold/10 border border-qt-gold/30 rounded-md text-qt-gold text-sm">
                        DEV OTP: <span className="font-mono font-bold">{devOtp}</span>
                    </div>
                )}

                {!email || !password ? (
                    <form
                        onSubmit={async (e) => {
                            e.preventDefault();
                            await requestOtp();
                        }}
                        className="space-y-6"
                    >
                        <div>
                            <label className="block text-xs font-bold tracking-wider text-neutral-400 uppercase mb-2">
                                Email
                            </label>
                            <input
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full h-12 px-4 rounded-sm border border-white/5 bg-qt-matte focus:bg-black focus:ring-1 focus:ring-qt-gold focus:border-qt-gold transition-all outline-none text-white"
                                disabled={isLoading}
                                required
                                type="email"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold tracking-wider text-neutral-400 uppercase mb-2">
                                Password
                            </label>
                            <input
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full h-12 px-4 rounded-sm border border-white/5 bg-qt-matte focus:bg-black focus:ring-1 focus:ring-qt-gold focus:border-qt-gold transition-all outline-none text-white tracking-widest"
                                disabled={isLoading}
                                required
                                type="password"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full h-12 text-sm font-bold tracking-widest uppercase bg-qt-gold hover:bg-qt-goldBright text-black rounded-sm transition-all duration-300 disabled:opacity-50"
                        >
                            {isLoading ? "Sending..." : "Send OTP"}
                        </button>
                    </form>
                ) : (
                    <>
                        <form onSubmit={handleVerify} className="space-y-6">
                            <div>
                                <label className="block text-xs font-bold tracking-wider text-neutral-400 uppercase mb-2 text-center">
                                    Verification Code
                                </label>
                                <input
                                    value={code}
                                    onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                                    className="w-full h-14 px-4 rounded-sm border border-white/5 bg-qt-matte focus:bg-black focus:ring-1 focus:ring-qt-gold focus:border-qt-gold transition-all outline-none text-white font-mono text-xl tracking-[0.5em] text-center"
                                    placeholder="000000"
                                    maxLength={6}
                                    disabled={isLoading}
                                    autoFocus
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading || code.length !== 6}
                                className="w-full h-12 text-sm font-bold tracking-widest uppercase bg-qt-gold hover:bg-qt-goldBright text-black rounded-sm transition-all duration-300 disabled:opacity-50"
                            >
                                {isLoading ? "Verifying..." : "Verify"}
                            </button>
                        </form>

                        <div className="mt-6 text-center">
                            <button
                                type="button"
                                onClick={requestOtp}
                                disabled={isLoading || resendCooldown > 0}
                                className="text-xs font-bold uppercase tracking-widest text-neutral-400 hover:text-white transition-colors disabled:opacity-50"
                            >
                                {resendCooldown > 0 ? `Resend OTP (${resendCooldown}s)` : "Resend OTP"}
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
