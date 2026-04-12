"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FormSubmitButton } from "@/components/ui/form-submit-button";
import { UserBalanceForms } from "./UserBalanceForms";
import {
    deleteUserAccount,
    setUserGrowth,
    setUserSuspended,
    updateUserOnboardingStatus,
    updateUserRole,
} from "./actions";

type AdminUserRow = {
    _id: string;
    name: string;
    email: string;
    role: "user" | "admin";
    onboardingStatus: "pending_kyc" | "under_review" | "approved" | "rejected";
    suspendedAt?: string | null;
    createdAt?: string;
    initialCapital: number;
    accountGrowth: number;
    portfolio?: {
        totalValue: number;
        investedCapital: number;
        unrealizedGain: number;
        annualizedReturn: number;
    } | null;
};

export function AdminUsersLive({ initialRows }: { initialRows: AdminUserRow[] }) {
    const [rows, setRows] = useState<AdminUserRow[]>(initialRows);
    const [isSyncing, setIsSyncing] = useState(false);

    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const mountedRef = useRef(true);
    const fetchingRef = useRef(false);

    const getRandomInterval = useCallback(() => {
        return 2000 + Math.floor(Math.random() * 1000);
    }, []);

    const clearTimer = useCallback(() => {
        if (timerRef.current) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
        }
    }, []);

    const fetchRows = useCallback(async () => {
        if (fetchingRef.current) return;
        fetchingRef.current = true;
        setIsSyncing(true);

        try {
            const res = await fetch("/api/admin/users/live", { cache: "no-store" });
            const data = await res.json().catch(() => []);

            if (!res.ok) {
                throw new Error(data?.message || "Failed to fetch users.");
            }

            if (!mountedRef.current) return;

            setRows((prev) => {
                const a = JSON.stringify(prev);
                const b = JSON.stringify(data);
                return a === b ? prev : data;
            });
        } catch {
        } finally {
            if (!mountedRef.current) return;
            fetchingRef.current = false;
            setIsSyncing(false);
            timerRef.current = setTimeout(() => {
                void fetchRows();
            }, getRandomInterval());
        }
    }, [getRandomInterval]);

    useEffect(() => {
        mountedRef.current = true;
        timerRef.current = setTimeout(() => {
            void fetchRows();
        }, getRandomInterval());

        return () => {
            mountedRef.current = false;
            clearTimer();
        };
    }, [clearTimer, fetchRows, getRandomInterval]);

    useEffect(() => {
        const onFocus = () => {
            clearTimer();
            void fetchRows();
        };

        const onVisibility = () => {
            if (document.visibilityState === "visible") {
                clearTimer();
                void fetchRows();
            }
        };

        window.addEventListener("focus", onFocus);
        document.addEventListener("visibilitychange", onVisibility);

        return () => {
            window.removeEventListener("focus", onFocus);
            document.removeEventListener("visibilitychange", onVisibility);
        };
    }, [clearTimer, fetchRows]);

    const formatPortfolioNumber = (value: number | null | undefined) =>
        Number(value ?? 0).toFixed(2);

    return (
        <>
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-8">
                <div>
                    <h1 className="text-3xl font-serif text-qt-gold uppercase tracking-widest">
                        User Management
                    </h1>
                    <p className="text-sm text-neutral-400 mt-2">
                        Update roles, verification, and portfolio balances.
                    </p>
                </div>

                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-neutral-500">
                        <span
                            className={`inline-block h-2 w-2 rounded-full ${
                                isSyncing ? "bg-qt-gold animate-pulse" : "bg-green-500"
                            }`}
                        />
                        {isSyncing ? "Syncing" : "Live"}
                    </div>

                    <Link
                        href="/admin"
                        className="text-xs font-bold uppercase tracking-widest text-qt-gold hover:text-white transition-colors"
                    >
                        Back
                    </Link>
                </div>
            </div>

            <div className="bg-qt-dark/50 border border-white/10 rounded-lg overflow-hidden">
                <div className="p-6 space-y-4">
                    {rows.map((u) => (
                        <div key={u._id} className="bg-black/20 border border-white/10 rounded-lg p-5">
                            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                                <div className="min-w-0">
                                    <div className="flex items-center gap-3">
                                        <h2 className="text-white font-semibold truncate">{u.name || u.email}</h2>
                                        {u.suspendedAt ? (
                                            <span className="text-[10px] px-2 py-1 rounded-sm uppercase tracking-widest font-bold bg-red-500/10 text-red-400 border border-red-500/30">
                                                Suspended
                                            </span>
                                        ) : null}
                                    </div>
                                    <div className="text-xs text-neutral-500 font-mono truncate">{u.email}</div>
                                </div>

                                <div className="grid w-full grid-cols-1 gap-3 sm:w-auto sm:grid-cols-2 lg:flex lg:items-center">
                                    <form
                                        action={async (formData) => {
                                            "use server";
                                            const role = formData.get("role") as "user" | "admin";
                                            await updateUserRole(u._id, role);
                                        }}
                                    >
                                        <label className="block text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">
                                            Role
                                        </label>
                                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                                            <select
                                                name="role"
                                                defaultValue={u.role}
                                                className="bg-qt-matte border border-white/10 text-white text-xs font-bold uppercase tracking-widest p-2 rounded-sm outline-none focus:border-qt-gold transition-colors"
                                            >
                                                <option value="user">user</option>
                                                <option value="admin">admin</option>
                                            </select>
                                            <FormSubmitButton
                                                label="Save"
                                                pendingLabel="Saving..."
                                                className="text-xs font-bold uppercase tracking-widest text-qt-gold hover:text-white transition-colors"
                                            />
                                        </div>
                                    </form>

                                    <form
                                        action={async (formData) => {
                                            "use server";
                                            const status = formData.get("onboardingStatus") as AdminUserRow["onboardingStatus"];
                                            await updateUserOnboardingStatus(u._id, status);
                                        }}
                                    >
                                        <label className="block text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">
                                            KYC
                                        </label>
                                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                                            <select
                                                name="onboardingStatus"
                                                defaultValue={u.onboardingStatus}
                                                className="bg-qt-matte border border-white/10 text-white text-xs font-bold uppercase tracking-widest p-2 rounded-sm outline-none focus:border-qt-gold transition-colors"
                                            >
                                                <option value="pending_kyc">pending_kyc</option>
                                                <option value="under_review">under_review</option>
                                                <option value="approved">approved</option>
                                                <option value="rejected">rejected</option>
                                            </select>
                                            <FormSubmitButton
                                                label="Save"
                                                pendingLabel="Saving..."
                                                className="text-xs font-bold uppercase tracking-widest text-qt-gold hover:text-white transition-colors"
                                            />
                                        </div>
                                    </form>
                                </div>
                            </div>

                            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                                <div className="bg-white/5 border border-white/10 rounded p-4">
                                    <div className="text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">
                                        Portfolio Value
                                    </div>
                                    <div className="text-white font-mono text-sm">
                                        {formatPortfolioNumber(u.portfolio?.totalValue)}
                                    </div>
                                </div>
                                <div className="bg-white/5 border border-white/10 rounded p-4">
                                    <div className="text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">
                                        Available Balance
                                    </div>
                                    <div className="text-white font-mono text-sm">
                                        {formatPortfolioNumber(u.portfolio?.investedCapital)}
                                    </div>
                                </div>
                                <div className="bg-white/5 border border-white/10 rounded p-4">
                                    <div className="text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">
                                        PROFITS
                                    </div>
                                    <div className="text-white font-mono text-sm">
                                        {formatPortfolioNumber(u.portfolio?.unrealizedGain)}
                                    </div>
                                </div>
                                <div className="bg-white/5 border border-white/10 rounded p-4">
                                    <div className="text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">
                                        Growth
                                    </div>
                                    <div className="text-white font-mono text-sm">
                                        {formatPortfolioNumber(u.portfolio?.annualizedReturn)}%
                                    </div>
                                </div>
                            </div>

                            <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
                                <form
                                    action={async () => {
                                        "use server";
                                        await setUserSuspended(u._id, !Boolean(u.suspendedAt));
                                    }}
                                >
                                    <FormSubmitButton
                                        label={u.suspendedAt ? "Unsuspend" : "Suspend"}
                                        pendingLabel="Updating..."
                                        className={`text-xs font-bold uppercase tracking-widest transition-colors ${
                                            u.suspendedAt ? "text-green-400 hover:text-white" : "text-red-400 hover:text-white"
                                        }`}
                                    />
                                </form>

                                <details className="text-left">
                                    <summary className="text-xs font-bold uppercase tracking-widest text-qt-gold hover:text-white cursor-pointer">
                                        Update
                                    </summary>
                                    <div className="mt-3 bg-qt-matte border border-white/10 rounded-lg p-4 w-full max-w-2xl">
                                        <form
                                            action={async (formData) => {
                                                "use server";
                                                const initialCapital = Number(formData.get("initialCapital"));
                                                const accountGrowth = Number(formData.get("accountGrowth")) / 100;
                                                await setUserGrowth({ userId: u._id, initialCapital, accountGrowth });
                                            }}
                                            className="space-y-3 mb-4"
                                        >
                                            <div className="text-[10px] uppercase tracking-widest font-bold text-qt-gold mb-2">
                                                Portfolio Engine
                                            </div>
                                            <div className="grid grid-cols-2 gap-3">
                                                <div>
                                                    <label className="block text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">
                                                        Initial Capital (USD)
                                                    </label>
                                                    <input
                                                        name="initialCapital"
                                                        type="number"
                                                        step="0.01"
                                                        defaultValue={u.initialCapital}
                                                        className="w-full bg-black/30 border border-white/10 rounded px-3 py-2 text-white font-mono text-sm outline-none focus:border-qt-gold"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">
                                                        User Growth (%)
                                                    </label>
                                                    <input
                                                        name="accountGrowth"
                                                        type="number"
                                                        step="0.01"
                                                        defaultValue={(u.accountGrowth * 100).toFixed(2)}
                                                        className="w-full bg-black/30 border border-white/10 rounded px-3 py-2 text-white font-mono text-sm outline-none focus:border-qt-gold"
                                                    />
                                                </div>
                                            </div>
                                            <FormSubmitButton
                                                label="Save Growth Settings"
                                                pendingLabel="Saving..."
                                                className="btn-secondary w-full"
                                            />
                                        </form>

                                        <div className="h-px bg-white/10 my-4"></div>

                                        <UserBalanceForms
                                            key={`${u._id}-${u.portfolio?.totalValue ?? 0}-${u.portfolio?.investedCapital ?? 0}-${u.portfolio?.unrealizedGain ?? 0}-${u.portfolio?.annualizedReturn ?? 0}`}
                                            userId={u._id}
                                            portfolio={u.portfolio ?? null}
                                        />

                                        <div className="h-px bg-white/10 my-4"></div>

                                        <form
                                            action={async (formData) => {
                                                "use server";
                                                const confirm = String(formData.get("confirm") || "");
                                                await deleteUserAccount({ userId: u._id, confirm });
                                            }}
                                            className="space-y-3"
                                        >
                                            <div className="text-[10px] uppercase tracking-widest font-bold text-neutral-500">
                                                Delete User (irreversible)
                                            </div>
                                            <input
                                                name="confirm"
                                                placeholder='Type "DELETE" to confirm'
                                                className="w-full bg-black/30 border border-white/10 rounded px-3 py-2 text-white font-mono text-sm outline-none focus:border-red-500"
                                            />
                                            <FormSubmitButton
                                                label="Delete User"
                                                pendingLabel="Deleting..."
                                                className="w-full bg-red-500/10 border border-red-500/30 text-red-400 py-2 rounded font-bold uppercase tracking-widest hover:bg-red-500/20 transition-colors"
                                            />
                                        </form>
                                    </div>
                                </details>
                            </div>
                        </div>
                    ))}
                    </div>
            </div>
        </>
    );
}
