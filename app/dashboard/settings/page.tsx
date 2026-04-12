"use client";

import { Icons } from "@/components/ui/icons";
import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

type SecurityActionType = "" | "change_email" | "change_password" | "disable_2fa";

export default function SettingsPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const needsProfile = searchParams?.get?.("completeProfile") === "1";

    const [name, setName] = useState("");
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
    const [isUpdating2FA, setIsUpdating2FA] = useState(false);
    const [showPasswordForm, setShowPasswordForm] = useState(false);

    const [email, setEmail] = useState("");
    const [newEmail, setNewEmail] = useState("");
    const [isUpdatingEmail, setIsUpdatingEmail] = useState(false);
    const [showEmailForm, setShowEmailForm] = useState(false);

    const [emailMessage, setEmailMessage] = useState("");
    const [emailError, setEmailError] = useState("");
    const [passwordMessage, setPasswordMessage] = useState("");
    const [passwordError, setPasswordError] = useState("");
    const [twoFactorMessage, setTwoFactorMessage] = useState("");
    const [twoFactorError, setTwoFactorError] = useState("");

    const [emailFeedbackVisible, setEmailFeedbackVisible] = useState(false);
    const [passwordFeedbackVisible, setPasswordFeedbackVisible] = useState(false);
    const [twoFactorFeedbackVisible, setTwoFactorFeedbackVisible] = useState(false);
    const [profileFeedbackVisible, setProfileFeedbackVisible] = useState(false);

    const [showOtpPanel, setShowOtpPanel] = useState(false);
    const [otpCode, setOtpCode] = useState("");
    const [otpAction, setOtpAction] = useState<SecurityActionType>("");
    const [otpMessage, setOtpMessage] = useState("");
    const [otpError, setOtpError] = useState("");
    const [otpVisible, setOtpVisible] = useState(false);
    const [isRequestingOtp, setIsRequestingOtp] = useState(false);
    const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);

    const emailTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const passwordTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const twoFactorTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const profileTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const otpTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const clearTimer = (timerRef: React.MutableRefObject<ReturnType<typeof setTimeout> | null>) => {
        if (timerRef.current) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
        }
    };

    const scheduleFeedbackHide = (
        type: "profile" | "email" | "password" | "twoFactor" | "otp",
        clearMessage: () => void
    ) => {
        const timerMap = {
            profile: profileTimerRef,
            email: emailTimerRef,
            password: passwordTimerRef,
            twoFactor: twoFactorTimerRef,
            otp: otpTimerRef,
        };

        const setVisibleMap = {
            profile: setProfileFeedbackVisible,
            email: setEmailFeedbackVisible,
            password: setPasswordFeedbackVisible,
            twoFactor: setTwoFactorFeedbackVisible,
            otp: setOtpVisible,
        };

        clearTimer(timerMap[type]);
        setVisibleMap[type](true);

        timerMap[type].current = setTimeout(() => {
            setVisibleMap[type](false);

            setTimeout(() => {
                clearMessage();
            }, 500);
        }, 3000);
    };

    useEffect(() => {
        const run = async () => {
            const res = await fetch("/api/user/me", { cache: "no-store" });
            if (!res.ok) return;

            const user = await res.json();

            if (user?.name) setName(user.name);
            if (typeof user?.twoFactorEnabled === "boolean") setTwoFactorEnabled(user.twoFactorEnabled);
            if (user?.email) {
                setEmail(user.email);
                setNewEmail(user.email);
            }
        };

        run();

        return () => {
            clearTimer(emailTimerRef);
            clearTimer(passwordTimerRef);
            clearTimer(twoFactorTimerRef);
            clearTimer(profileTimerRef);
            clearTimer(otpTimerRef);
        };
    }, []);

    const feedbackBoxClass = (visible: boolean, tone: "success" | "error") =>
        `rounded-sm border px-4 py-3 text-sm transition-all duration-500 ${
            tone === "success"
                ? "border-green-500/30 bg-green-500/10 text-green-400"
                : "border-red-500/30 bg-red-500/10 text-red-400"
        } ${visible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-1"}`;

    const resetOtpUi = () => {
        setOtpCode("");
        setOtpMessage("");
        setOtpError("");
    };

    const requestSecurityOtp = async (actionType: Exclude<SecurityActionType, "">) => {
        setIsRequestingOtp(true);
        setOtpError("");
        setOtpMessage("");

        try {
            let body: Record<string, unknown> = { actionType };

            if (actionType === "change_email") {
                body = { actionType, newEmail };
            }

            if (actionType === "change_password") {
                body = {
                    actionType,
                    currentPassword,
                    newPassword,
                    confirmPassword,
                };
            }

            if (actionType === "disable_2fa") {
                body = { actionType };
            }

            const res = await fetch("/api/account/security/request-otp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });

            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.message || "Failed to send verification code.");

            setOtpAction(actionType);
            setShowOtpPanel(true);
            setOtpMessage(data.message || "Verification code sent.");
            scheduleFeedbackHide("otp", () => {
                setOtpMessage("");
                setOtpError("");
            });
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : "Failed to send verification code.";
            if (actionType === "change_email") {
                setEmailError(message);
                scheduleFeedbackHide("email", () => {
                    setEmailMessage("");
                    setEmailError("");
                });
            } else if (actionType === "change_password") {
                setPasswordError(message);
                scheduleFeedbackHide("password", () => {
                    setPasswordMessage("");
                    setPasswordError("");
                });
            } else {
                setTwoFactorError(message);
                scheduleFeedbackHide("twoFactor", () => {
                    setTwoFactorMessage("");
                    setTwoFactorError("");
                });
            }
        } finally {
            setIsRequestingOtp(false);
        }
    };

    const verifySecurityOtp = async () => {
        setIsVerifyingOtp(true);
        setOtpError("");
        setOtpMessage("");

        try {
            const res = await fetch("/api/account/security/verify-otp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ code: otpCode }),
            });

            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.message || "Failed to verify code.");

            if (otpAction === "change_email") {
                setEmail(newEmail);
                setShowEmailForm(false);
                setEmailMessage(data.message || "Email updated successfully.");
                scheduleFeedbackHide("email", () => {
                    setEmailMessage("");
                    setEmailError("");
                });
            }

            if (otpAction === "change_password") {
                setCurrentPassword("");
                setNewPassword("");
                setConfirmPassword("");
                setShowPasswordForm(false);
                setPasswordMessage(data.message || "Password updated successfully.");
                scheduleFeedbackHide("password", () => {
                    setPasswordMessage("");
                    setPasswordError("");
                });
            }

            if (otpAction === "disable_2fa") {
                setTwoFactorEnabled(false);
                setTwoFactorMessage(data.message || "Two-factor authentication disabled.");
                scheduleFeedbackHide("twoFactor", () => {
                    setTwoFactorMessage("");
                    setTwoFactorError("");
                });
            }

            setOtpMessage("Verification successful.");
            setShowOtpPanel(false);
            resetOtpUi();
            setOtpAction("");
        } catch (err: unknown) {
            setOtpError(err instanceof Error ? err.message : "Failed to verify code.");
            scheduleFeedbackHide("otp", () => {
                setOtpMessage("");
                setOtpError("");
            });
        } finally {
            setIsVerifyingOtp(false);
        }
    };

    const saveProfile = async () => {
        setIsSaving(true);
        setError("");
        setSuccess("");

        try {
            const res = await fetch("/api/user/profile", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name }),
            });

            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.message || "Failed to update profile");

            setSuccess("Profile updated successfully.");
            scheduleFeedbackHide("profile", () => {
                setSuccess("");
                setError("");
            });

            if (needsProfile) {
                router.replace("/dashboard");
                router.refresh();
            }
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Failed to update profile");
            scheduleFeedbackHide("profile", () => {
                setSuccess("");
                setError("");
            });
        } finally {
            setIsSaving(false);
        }
    };

    const updateEmail = async () => {
        setEmailError("");
        setEmailMessage("");
        await requestSecurityOtp("change_email");
    };

    const updatePassword = async () => {
        setPasswordError("");
        setPasswordMessage("");
        await requestSecurityOtp("change_password");
    };

    const updateTwoFactor = async (enabled: boolean) => {
        if (enabled) {
            setIsUpdating2FA(true);
            setTwoFactorError("");
            setTwoFactorMessage("");

            try {
                const res = await fetch("/api/account/2fa", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ enabled: true }),
                });

                const data = await res.json().catch(() => ({}));
                if (!res.ok) throw new Error(data.message || "Failed to update two-factor authentication.");

                setTwoFactorEnabled(true);
                setTwoFactorMessage(data.message || "2FA updated successfully.");
                scheduleFeedbackHide("twoFactor", () => {
                    setTwoFactorMessage("");
                    setTwoFactorError("");
                });
            } catch (err: unknown) {
                setTwoFactorError(err instanceof Error ? err.message : "Failed to update 2FA.");
                scheduleFeedbackHide("twoFactor", () => {
                    setTwoFactorMessage("");
                    setTwoFactorError("");
                });
            } finally {
                setIsUpdating2FA(false);
            }

            return;
        }

        setTwoFactorError("");
        setTwoFactorMessage("");
        await requestSecurityOtp("disable_2fa");
    };

    return (
        <div className="p-4 sm:p-6 lg:p-10 max-w-7xl mx-auto space-y-8 sm:space-y-10 animate-fade-in relative min-h-full">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 border-b border-white/10 pb-6">
                <div>
                    <h1 className="text-3xl font-serif text-white tracking-wide mb-2">Security & Settings</h1>
                    <p className="text-neutral-400 text-sm tracking-widest uppercase">
                        Client Profile & Access Control
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-qt-dark border border-white/5 rounded-sm shadow-soft overflow-hidden">
                        <div className="p-6 border-b border-white/5 flex items-center justify-between">
                            <h3 className="text-sm font-bold uppercase tracking-widest text-qt-gold">Profile</h3>
                            {needsProfile ? (
                                <span className="text-[10px] uppercase tracking-widest font-bold text-red-400 border border-red-500/30 bg-red-500/10 px-2 py-1 rounded-sm">
                                    Required
                                </span>
                            ) : null}
                        </div>

                        <div className="p-6 space-y-4">
                            {(error || success) ? (
                                <div className={feedbackBoxClass(profileFeedbackVisible, error ? "error" : "success")}>
                                    {error || success}
                                </div>
                            ) : null}

                            <div>
                                <label className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-2">
                                    Username / Display Name
                                </label>
                                <input
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full h-12 px-4 rounded-sm border border-white/10 bg-qt-matte focus:border-qt-gold focus:ring-1 focus:ring-qt-gold outline-none text-white transition-colors"
                                    placeholder="Enter your name"
                                    disabled={isSaving}
                                />
                            </div>

                            <button
                                type="button"
                                onClick={saveProfile}
                                disabled={isSaving || !name.trim()}
                                className="btn-primary"
                            >
                                {isSaving ? "Saving..." : "Save Profile"}
                            </button>
                        </div>
                    </div>

                    <div className="bg-qt-dark border border-white/5 rounded-sm p-6 sm:p-8 shadow-soft flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                            <h3 className="text-lg font-serif text-white mb-1">Account Security Level</h3>
                            <p className="text-sm text-neutral-400">All recommended security measures are active.</p>
                        </div>
                        <div className="py-2 px-4 rounded-sm border border-green-500/30 bg-green-500/5 text-green-400 flex items-center gap-2">
                            <Icons.shield className="w-5 h-5" />
                            <span className="text-xs font-bold uppercase tracking-widest">High SECURE</span>
                        </div>
                    </div>

                    <div className="bg-qt-dark border border-white/5 rounded-sm shadow-soft overflow-hidden">
                        <div className="p-6 border-b border-white/5 flex items-center justify-between">
                            <h3 className="text-sm font-bold uppercase tracking-widest text-qt-gold">Authentication</h3>
                        </div>

                        {showOtpPanel ? (
                            <div className="p-6 border-b border-white/5 bg-white/[0.02] space-y-4">
                                <div>
                                    <h4 className="text-white text-sm font-medium mb-1">Verification Required</h4>
                                    <p className="text-xs text-neutral-500">
                                        Enter the verification code sent to your email to continue.
                                    </p>
                                </div>

                                <input
                                    value={otpCode}
                                    onChange={(e) => setOtpCode(e.target.value)}
                                    className="w-full h-12 px-4 rounded-sm border border-white/10 bg-qt-matte focus:border-qt-gold focus:ring-1 focus:ring-qt-gold outline-none text-white transition-colors"
                                    placeholder="Enter 6-digit verification code"
                                />

                                {(otpError || otpMessage) ? (
                                    <div className={feedbackBoxClass(otpVisible, otpError ? "error" : "success")}>
                                        {otpError || otpMessage}
                                    </div>
                                ) : null}

                                <div className="flex flex-col sm:flex-row gap-3">
                                    <button
                                        type="button"
                                        onClick={verifySecurityOtp}
                                        disabled={isVerifyingOtp || !otpCode.trim()}
                                        className="btn-primary"
                                    >
                                        {isVerifyingOtp ? "Verifying..." : "Verify Code"}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowOtpPanel(false);
                                            setOtpAction("");
                                            resetOtpUi();
                                        }}
                                        className="btn-secondary"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        ) : null}

                        <div className="p-6 border-b border-white/5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 hover:bg-white/[0.02] transition-colors">
                            <div>
                                <h4 className="text-white text-sm font-medium mb-1">Two-Factor Authentication (2FA)</h4>
                                <p className="text-xs text-neutral-500">
                                    {twoFactorEnabled
                                        ? "Email 2FA is currently enabled for this account."
                                        : "Email 2FA is currently disabled for this account."}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => updateTwoFactor(!twoFactorEnabled)}
                                disabled={isUpdating2FA || isRequestingOtp}
                                className="btn-secondary w-full sm:w-auto"
                            >
                                {isUpdating2FA || isRequestingOtp ? "Processing..." : twoFactorEnabled ? "Disable" : "Enable"}
                            </button>
                        </div>

                        {(twoFactorError || twoFactorMessage) ? (
                            <div className="px-6 pt-4">
                                <div className={feedbackBoxClass(twoFactorFeedbackVisible, twoFactorError ? "error" : "success")}>
                                    {twoFactorError || twoFactorMessage}
                                </div>
                            </div>
                        ) : null}

                        <div className="p-6 border-b border-white/5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 hover:bg-white/[0.02] transition-colors">
                            <div>
                                <h4 className="text-white text-sm font-medium mb-1">Email Address</h4>
                                <p className="text-xs text-neutral-500">{email || "No email set"}</p>
                            </div>

                            <button
                                type="button"
                                onClick={() => {
                                    setEmailError("");
                                    setEmailMessage("");
                                    setShowEmailForm((prev) => !prev);
                                }}
                                className="btn-secondary w-full sm:w-auto"
                            >
                                {showEmailForm ? "Close" : "Change"}
                            </button>
                        </div>

                        {showEmailForm ? (
                            <div className="p-6 border-b border-white/5 space-y-4 bg-white/[0.02]">
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-2">
                                        New Email Address
                                    </label>
                                    <input
                                        type="email"
                                        value={newEmail}
                                        onChange={(e) => setNewEmail(e.target.value)}
                                        className="w-full h-12 px-4 rounded-sm border border-white/10 bg-qt-matte focus:border-qt-gold focus:ring-1 focus:ring-qt-gold outline-none text-white transition-colors"
                                    />
                                </div>

                                {(emailError || emailMessage) ? (
                                    <div className={feedbackBoxClass(emailFeedbackVisible, emailError ? "error" : "success")}>
                                        {emailError || emailMessage}
                                    </div>
                                ) : null}

                                <button
                                    type="button"
                                    onClick={updateEmail}
                                    disabled={isUpdatingEmail || isRequestingOtp}
                                    className="btn-primary"
                                >
                                    {isUpdatingEmail || isRequestingOtp ? "Sending Code..." : "Send Verification Code"}
                                </button>
                            </div>
                        ) : null}

                        <div className="p-6 border-b border-white/5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 hover:bg-white/[0.02] transition-colors">
                            <div>
                                <h4 className="text-white text-sm font-medium mb-1">Password</h4>
                                <p className="text-xs text-neutral-500">Update your password securely.</p>
                            </div>

                            <button
                                type="button"
                                onClick={() => {
                                    setPasswordError("");
                                    setPasswordMessage("");
                                    setShowPasswordForm((prev) => !prev);
                                }}
                                className="btn-secondary w-full sm:w-auto"
                            >
                                {showPasswordForm ? "Close" : "Update"}
                            </button>
                        </div>

                        {showPasswordForm ? (
                            <div className="p-6 border-b border-white/5 space-y-4 bg-white/[0.02]">
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-2">
                                        Current Password
                                    </label>
                                    <input
                                        type="password"
                                        value={currentPassword}
                                        onChange={(e) => setCurrentPassword(e.target.value)}
                                        className="w-full h-12 px-4 rounded-sm border border-white/10 bg-qt-matte focus:border-qt-gold focus:ring-1 focus:ring-qt-gold outline-none text-white transition-colors"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-2">
                                        New Password
                                    </label>
                                    <input
                                        type="password"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        className="w-full h-12 px-4 rounded-sm border border-white/10 bg-qt-matte focus:border-qt-gold focus:ring-1 focus:ring-qt-gold outline-none text-white transition-colors"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-2">
                                        Confirm New Password
                                    </label>
                                    <input
                                        type="password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        className="w-full h-12 px-4 rounded-sm border border-white/10 bg-qt-matte focus:border-qt-gold focus:ring-1 focus:ring-qt-gold outline-none text-white transition-colors"
                                    />
                                </div>

                                {(passwordError || passwordMessage) ? (
                                    <div className={feedbackBoxClass(passwordFeedbackVisible, passwordError ? "error" : "success")}>
                                        {passwordError || passwordMessage}
                                    </div>
                                ) : null}

                                <button
                                    type="button"
                                    onClick={updatePassword}
                                    disabled={isUpdatingPassword || isRequestingOtp}
                                    className="btn-primary"
                                >
                                    {isUpdatingPassword || isRequestingOtp ? "Sending Code..." : "Send Verification Code"}
                                </button>
                            </div>
                        ) : null}
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="bg-qt-dark border border-white/5 rounded-sm p-6 shadow-soft">
                        <h4 className="text-xs font-bold uppercase tracking-widest text-qt-gold mb-6 border-b border-white/10 pb-4">
                            Compliance & Identity
                        </h4>

                        <div className="space-y-6">
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-neutral-300">KYC Status</p>
                                <span className="text-[10px] text-green-400 border border-green-500/30 bg-green-500/5 px-2 py-1 rounded-sm uppercase tracking-widest font-bold flex items-center gap-1">
                                    <Icons.check className="w-3 h-3" /> Verified
                                </span>
                            </div>

                            <div className="flex items-center justify-between">
                                <p className="text-sm text-neutral-300">AML Clearance</p>
                                <span className="text-[10px] text-green-400 border border-green-500/30 bg-green-500/5 px-2 py-1 rounded-sm uppercase tracking-widest font-bold flex items-center gap-1">
                                    <Icons.check className="w-3 h-3" /> Verified
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="mt-12 text-center border-t border-white/5 pt-6 mx-auto">
                <p className="text-[10px] text-neutral-500 w-full max-w-xl mx-auto leading-relaxed">
                    Report unauthorized access immediately to your account manager.
                </p>
            </div>
        </div>
    );
}