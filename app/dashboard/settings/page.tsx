"use client";

import { Icons } from "@/components/ui/icons";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function SettingsPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const needsProfile = searchParams?.get?.("completeProfile") === "1";
    const [name, setName] = useState("");
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const showPendingActionMessage = (actionName: string) => {
        setError("");
        setSuccess(`${actionName} will be available in a secure update.`);
    };

    useEffect(() => {
        const run = async () => {
            const res = await fetch("/api/user/me", { cache: "no-store" });
            if (!res.ok) return;
            const user = await res.json();
            if (user?.name) setName(user.name);
        };
        run();
    }, []);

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
            setSuccess("Saved.");
            if (needsProfile) {
                router.replace("/dashboard");
                router.refresh();
            }
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Failed to update profile");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="p-6 lg:p-10 max-w-7xl mx-auto space-y-10 animate-fade-in relative min-h-full">
            {/* Header */}
            <div className="flex items-end justify-between border-b border-white/10 pb-6">
                <div>
                    <h1 className="text-3xl font-serif text-white tracking-wide mb-2">Security & Settings</h1>
                    <p className="text-neutral-400 text-sm tracking-widest uppercase">Client Profile & Access Control</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Left Column (Main Settings) */}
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
                            {error ? (
                                <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-sm text-red-400 text-sm">
                                    {error}
                                </div>
                            ) : null}
                            {success ? (
                                <div className="p-3 bg-green-500/10 border border-green-500/30 rounded-sm text-green-400 text-sm">
                                    {success}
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
                                className="bg-qt-gold hover:bg-qt-goldBright text-black font-bold text-xs tracking-widest uppercase px-4 py-3 rounded-sm transition-colors disabled:opacity-50"
                            >
                                {isSaving ? "Saving..." : "Save Profile"}
                            </button>
                        </div>
                    </div>

                    {/* Account Security Level */}
                    <div className="bg-qt-dark border border-white/5 rounded-sm p-8 shadow-soft flex items-center justify-between">
                        <div>
                            <h3 className="text-lg font-serif text-white mb-1">Account Security Level</h3>
                            <p className="text-sm text-neutral-400">All recommended security measures are active.</p>
                        </div>
                        <div className="py-2 px-4 rounded-sm border border-green-500/30 bg-green-500/5 text-green-400 flex items-center gap-2">
                            <Icons.shield className="w-5 h-5" />
                            <span className="text-xs font-bold uppercase tracking-widest">High SECURE</span>
                        </div>
                    </div>

                    {/* Authentication Settings */}
                    <div className="bg-qt-dark border border-white/5 rounded-sm shadow-soft overflow-hidden">
                        <div className="p-6 border-b border-white/5 flex items-center justify-between">
                            <h3 className="text-sm font-bold uppercase tracking-widest text-qt-gold">Authentication</h3>
                        </div>

                        <div className="p-6 border-b border-white/5 flex items-center justify-between hover:bg-white-[0.02] transition-colors">
                            <div>
                                <h4 className="text-white text-sm font-medium mb-1">Two-Factor Authentication (2FA)</h4>
                                <p className="text-xs text-neutral-500">Currently configured via Authing App (Device: iPhone 14 Pro).</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => showPendingActionMessage("2FA management")}
                                className="text-xs font-bold uppercase tracking-widest text-white border border-white/20 hover:border-white px-4 py-2 rounded-sm transition-colors block"
                            >
                                Manage
                            </button>
                        </div>

                        <div className="p-6 border-b border-white/5 flex items-center justify-between hover:bg-white-[0.02] transition-colors">
                            <div>
                                <h4 className="text-white text-sm font-medium mb-1">Password</h4>
                                <p className="text-xs text-neutral-500">Last changed 42 days ago.</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => showPendingActionMessage("Password update")}
                                className="text-xs font-bold uppercase tracking-widest text-white border border-white/20 hover:border-white px-4 py-2 rounded-sm transition-colors block"
                            >
                                Update
                            </button>
                        </div>
                    </div>

                    {/* Active Sessions */}
                    <div className="bg-qt-dark border border-white/5 rounded-sm shadow-soft overflow-hidden">
                        <div className="p-6 border-b border-white/5 flex items-center justify-between">
                            <h3 className="text-sm font-bold uppercase tracking-widest text-qt-gold">Recent Activity & Sessions</h3>
                            <button
                                type="button"
                                onClick={() => showPendingActionMessage("Session termination")}
                                className="text-xs text-neutral-500 hover:text-white uppercase tracking-widest font-bold"
                            >
                                Terminate All Other Sessions
                            </button>
                        </div>

                        <div className="flex flex-col">
                            <div className="p-6 border-b border-white/5 flex items-start sm:items-center justify-between flex-col sm:flex-row gap-4 hover:bg-white-[0.02] transition-colors">
                                <div className="flex items-start gap-4">
                                    <div className="w-10 h-10 rounded-sm bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                                        <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                                    </div>
                                    <div>
                                        <h4 className="text-white text-sm font-medium mb-1 flex items-center gap-2">Mac OS X · Chrome <span className="text-[10px] bg-green-500/20 text-green-400 px-2 py-0.5 rounded-sm uppercase tracking-wider font-bold">Current</span></h4>
                                        <p className="text-xs text-neutral-500 font-mono">IP: 192.168.1.1 · Manhattan, NY</p>
                                    </div>
                                </div>
                                <span className="text-xs text-neutral-500">Active now</span>
                            </div>

                            <div className="p-6 border-b border-white/5 flex items-start sm:items-center justify-between flex-col sm:flex-row gap-4 hover:bg-white-[0.02] transition-colors">
                                <div className="flex items-start gap-4">
                                    <div className="w-10 h-10 rounded-sm bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                                        <svg className="w-5 h-5 text-neutral-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
                                    </div>
                                    <div>
                                        <h4 className="text-neutral-300 text-sm font-medium mb-1">iOS 17.1 · Safari</h4>
                                        <p className="text-xs text-neutral-500 font-mono">IP: 172.56.21.8 · Hampton, NY</p>
                                    </div>
                                </div>
                                <span className="text-xs text-neutral-500">Last active 2 hours ago</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column (KYC & Documents) */}
                <div className="space-y-6">
                    {/* KYC Status */}
                    <div className="bg-qt-dark border border-white/5 rounded-sm p-6 shadow-soft">
                        <h4 className="text-xs font-bold uppercase tracking-widest text-qt-gold mb-6 border-b border-white/10 pb-4">Compliance & Identity</h4>

                        <div className="space-y-6">
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-neutral-300">KYC Status</p>
                                <span className="text-[10px] text-green-400 border border-green-500/30 bg-green-500/5 px-2 py-1 rounded-sm uppercase tracking-widest font-bold flex items-center gap-1"><Icons.check className="w-3 h-3" /> Verified</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-neutral-300">AML Clearance</p>
                                <span className="text-[10px] text-green-400 border border-green-500/30 bg-green-500/5 px-2 py-1 rounded-sm uppercase tracking-widest font-bold flex items-center gap-1"><Icons.check className="w-3 h-3" /> Verified</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-neutral-300">Next Review</p>
                                <span className="text-sm text-white font-mono">Jan 01, 2026</span>
                            </div>
                        </div>
                    </div>

                    {/* Disclosures Hub */}
                    <button
                        type="button"
                        onClick={() => showPendingActionMessage("Legal document hub")}
                        className="w-full text-left bg-qt-dark border border-white/5 rounded-sm p-6 shadow-soft hover:border-white/10 transition-colors cursor-pointer group"
                    >
                        <div className="flex items-center gap-4 mb-2">
                            <Icons.fileText className="w-5 h-5 text-qt-gold" />
                            <h4 className="text-sm font-bold uppercase tracking-widest text-white">Legal Documents</h4>
                        </div>
                        <p className="text-xs text-neutral-400 leading-relaxed mb-4">Access client agreements, multi-jurisdictional disclosures, and ADV forms.</p>
                        <span className="text-xs text-qt-gold uppercase tracking-widest font-bold group-hover:text-white transition-colors">Access Hub &rarr;</span>
                    </button>
                </div>
            </div>

            <div className="mt-12 text-center border-t border-white/5 pt-6 mx-auto">
                <p className="text-[10px] text-neutral-500 w-full max-w-xl mx-auto leading-relaxed">System protected by 256-bit AES encryption. Report unauthorized access immediately via your relationship manager.</p>
            </div>
        </div>
    );
}
