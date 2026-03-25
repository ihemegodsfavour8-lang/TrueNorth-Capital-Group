import Link from "next/link";
import { redirect } from "next/navigation";
import dbConnect from "@/lib/mongodb";
import { isAdminFromCookies } from "@/lib/auth";
import User from "@/models/User";
import Portfolio from "@/models/Portfolio";
import {
    createAdminAdjustment,
    deleteUserAccount,
    setUserPortfolioBalances,
    setUserSuspended,
    updateUserOnboardingStatus,
    updateUserRole,
} from "./actions";
import { FormSubmitButton } from "@/components/ui/form-submit-button";
import { AutoRefresh } from "@/components/ui/auto-refresh";

type AdminUserRow = {
    _id: string;
    name: string;
    email: string;
    role: "user" | "admin";
    onboardingStatus: "pending_kyc" | "under_review" | "approved" | "rejected";
    suspendedAt?: string | null;
    createdAt?: string;
    portfolio?: {
        totalValue: number;
        investedCapital: number;
        unrealizedGain: number;
        annualizedReturn: number;
    } | null;
};

export default async function AdminUsersPage() {
    if (!(await isAdminFromCookies())) {
        redirect("/dashboard");
    }

    await dbConnect();
    const users = (await User.find({})
        .select("name email role onboardingStatus createdAt suspendedAt")
        .sort({ createdAt: -1 })
        .lean()) as unknown as Array<{
        _id: unknown;
        name: string;
        email: string;
        role: "user" | "admin";
        onboardingStatus: "pending_kyc" | "under_review" | "approved" | "rejected";
        createdAt?: Date;
        suspendedAt?: Date | null;
    }>;

    const userIds = users.map((u) => String(u._id));
    const portfolios = (await Portfolio.find({ userId: { $in: userIds } }).lean()) as unknown as Array<{
        userId: unknown;
        totalValue: number;
        investedCapital: number;
        unrealizedGain: number;
        annualizedReturn: number;
    }>;
    const portfolioByUserId = new Map<string, AdminUserRow["portfolio"]>();
    for (const p of portfolios) {
        portfolioByUserId.set(String(p.userId), {
            totalValue: Number(p.totalValue || 0),
            investedCapital: Number(p.investedCapital || 0),
            unrealizedGain: Number(p.unrealizedGain || 0),
            annualizedReturn: Number(p.annualizedReturn || 0),
        });
    }

    const rows: AdminUserRow[] = users.map((u) => ({
        _id: String(u._id),
        name: u.name,
        email: u.email,
        role: u.role,
        onboardingStatus: u.onboardingStatus,
        createdAt: u.createdAt ? u.createdAt.toISOString() : undefined,
        suspendedAt: u.suspendedAt ? u.suspendedAt.toISOString() : null,
        portfolio: portfolioByUserId.get(String(u._id)) ?? null,
    }));

    return (
        <div className="min-h-screen bg-gradient-to-b from-qt-bg via-qt-matte to-qt-darker text-white p-4 sm:p-6 lg:p-8">
            <AutoRefresh everyMs={15000} />
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-8">
                <div>
                    <h1 className="text-3xl font-serif text-qt-gold uppercase tracking-widest">User Management</h1>
                    <p className="text-sm text-neutral-400 mt-2">Update roles, verification, and portfolio balances.</p>
                </div>
                <Link href="/admin" className="text-xs font-bold uppercase tracking-widest text-qt-gold hover:text-white transition-colors">
                    Back
                </Link>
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

                                <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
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
                                        <div className="flex items-center gap-2">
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
                                        <div className="flex items-center gap-2">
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

                            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                <div className="bg-white/5 border border-white/10 rounded p-4">
                                    <div className="text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">Portfolio Value</div>
                                    <div className="text-white font-mono text-sm">{u.portfolio ? u.portfolio.totalValue.toFixed(2) : "0.00"}</div>
                                </div>
                                <div className="bg-white/5 border border-white/10 rounded p-4">
                                    <div className="text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">Account Balance</div>
                                    <div className="text-white font-mono text-sm">{u.portfolio ? u.portfolio.investedCapital.toFixed(2) : "0.00"}</div>
                                </div>
                                <div className="bg-white/5 border border-white/10 rounded p-4">
                                    <div className="text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">Unrealized</div>
                                    <div className="text-white font-mono text-sm">{u.portfolio ? u.portfolio.unrealizedGain.toFixed(2) : "0.00"}</div>
                                </div>
                                <div className="bg-white/5 border border-white/10 rounded p-4">
                                    <div className="text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">Ann. Return</div>
                                    <div className="text-white font-mono text-sm">{u.portfolio ? `${u.portfolio.annualizedReturn.toFixed(2)}%` : "0.00%"}</div>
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
                                                        const totalValue = Number(formData.get("totalValue"));
                                                        const investedCapital = Number(formData.get("investedCapital"));
                                                        const unrealizedGain = Number(formData.get("unrealizedGain"));
                                                        const annualizedReturn = Number(formData.get("annualizedReturn"));
                                                        await setUserPortfolioBalances({
                                                            userId: u._id,
                                                            totalValue,
                                                            investedCapital,
                                                            unrealizedGain,
                                                            annualizedReturn,
                                                        });
                                                    }}
                                                    className="space-y-3"
                                                >
                                                    <div className="grid grid-cols-2 gap-3">
                                                        <div>
                                                            <label className="block text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">Portfolio Value</label>
                                                            <input
                                                                name="totalValue"
                                                                defaultValue={u.portfolio?.totalValue ?? 0}
                                                                className="w-full bg-black/30 border border-white/10 rounded px-3 py-2 text-white font-mono text-sm outline-none focus:border-qt-gold"
                                                            />
                                                        </div>
                                                        <div>
                                                            <label className="block text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">Account Balance</label>
                                                            <input
                                                                name="investedCapital"
                                                                defaultValue={u.portfolio?.investedCapital ?? 0}
                                                                className="w-full bg-black/30 border border-white/10 rounded px-3 py-2 text-white font-mono text-sm outline-none focus:border-qt-gold"
                                                            />
                                                        </div>
                                                        <div>
                                                            <label className="block text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">Unrealized</label>
                                                            <input
                                                                name="unrealizedGain"
                                                                defaultValue={u.portfolio?.unrealizedGain ?? 0}
                                                                className="w-full bg-black/30 border border-white/10 rounded px-3 py-2 text-white font-mono text-sm outline-none focus:border-qt-gold"
                                                            />
                                                        </div>
                                                        <div>
                                                            <label className="block text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">Ann. %</label>
                                                            <input
                                                                name="annualizedReturn"
                                                                defaultValue={u.portfolio?.annualizedReturn ?? 0}
                                                                className="w-full bg-black/30 border border-white/10 rounded px-3 py-2 text-white font-mono text-sm outline-none focus:border-qt-gold"
                                                            />
                                                        </div>
                                                    </div>
                                                    <FormSubmitButton
                                                        label="Save Balances"
                                                        pendingLabel="Saving..."
                                                        className="w-full bg-qt-gold text-black py-2 rounded font-bold uppercase tracking-widest hover:bg-yellow-500 transition-colors"
                                                    />
                                                </form>

                                                <div className="h-px bg-white/10 my-4"></div>

                                                <form
                                                    action={async (formData) => {
                                                        "use server";
                                                        const amountUsd = Number(formData.get("amountUsd"));
                                                        const memo = String(formData.get("memo") || "");
                                                        await createAdminAdjustment({ userId: u._id, amountUsd, memo });
                                                    }}
                                                    className="space-y-3"
                                                >
                                                    <div className="grid grid-cols-2 gap-3">
                                                        <div>
                                                            <label className="block text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">Adjustment USD</label>
                                                            <input
                                                                name="amountUsd"
                                                                placeholder="e.g. 500 or -250"
                                                                className="w-full bg-black/30 border border-white/10 rounded px-3 py-2 text-white font-mono text-sm outline-none focus:border-qt-gold"
                                                            />
                                                        </div>
                                                        <div>
                                                            <label className="block text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">Memo</label>
                                                            <input
                                                                name="memo"
                                                                placeholder="Reason"
                                                                className="w-full bg-black/30 border border-white/10 rounded px-3 py-2 text-white text-sm outline-none focus:border-qt-gold"
                                                            />
                                                        </div>
                                                    </div>
                                                    <FormSubmitButton
                                                        label="Create Adjustment Transaction"
                                                        pendingLabel="Creating..."
                                                        className="w-full border border-white/10 text-white py-2 rounded font-bold uppercase tracking-widest hover:border-qt-gold hover:text-qt-gold transition-colors"
                                                    />
                                                </form>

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
        </div>
    );
}
