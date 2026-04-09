import Link from "next/link";
import { redirect } from "next/navigation";
import dbConnect from "@/lib/mongodb";
import { isAdminFromCookies } from "@/lib/auth";
import User from "@/models/User";
import Portfolio from "@/models/Portfolio";
import PortfolioConfig from "@/models/PortfolioConfig";
import {
    deleteUserAccount,
    setGlobalProfitRate,
    setUserGrowth,
    setUserSuspended,
    updateUserOnboardingStatus,
    updateUserRole,
} from "./actions";
import { FormSubmitButton } from "@/components/ui/form-submit-button";
import { AutoRefresh } from "@/components/ui/auto-refresh";
import { UserBalanceForms } from "./UserBalanceForms";
import { DEFAULT_REFRESH_INTERVAL_MS } from "@/lib/refresh";
import { DEFAULT_GLOBAL_PROFIT_RATE } from "@/lib/portfolio/engine";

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

export default async function AdminUsersPage() {
    if (!(await isAdminFromCookies())) {
        redirect("/admin/login");
    }

    await dbConnect();
    const [users, portfolioConfig] = await Promise.all([
        User.find({})
            .select("name email role onboardingStatus createdAt suspendedAt initialCapital accountGrowth")
            .sort({ createdAt: -1 })
            .lean() as unknown as Promise<Array<{
                _id: unknown;
                name: string;
                email: string;
                role: "user" | "admin";
                onboardingStatus: "pending_kyc" | "under_review" | "approved" | "rejected";
                createdAt?: Date;
                suspendedAt?: Date | null;
                initialCapital?: number;
                accountGrowth?: number;
            }>>,
        PortfolioConfig.findOne({}).lean() as unknown as Promise<{
            globalProfitRate?: number;
            targetAllocation?: {
                stocks?: number; bonds?: number; crypto?: number; reits?: number; gold?: number;
            };
        } | null>,
    ]);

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

    const globalProfitRate = portfolioConfig?.globalProfitRate ?? DEFAULT_GLOBAL_PROFIT_RATE;
    const rows: AdminUserRow[] = users.map((u) => ({
        portfolio: portfolioByUserId.get(String(u._id)) ?? (() => {
            const initialCapital = Number(u.initialCapital ?? 0);
            const accountGrowth = Number(u.accountGrowth ?? 0);
            const derivedTotalValue = initialCapital * (1 + accountGrowth) * (1 + globalProfitRate);
            if (derivedTotalValue <= 0 && initialCapital <= 0) {
                return null;
            }

            return {
                totalValue: derivedTotalValue,
                investedCapital: initialCapital,
                unrealizedGain: derivedTotalValue - initialCapital,
                annualizedReturn: initialCapital > 0 ? ((derivedTotalValue / initialCapital) - 1) * 100 : 0,
            };
        })(),
        _id: String(u._id),
        name: u.name,
        email: u.email,
        role: u.role,
        onboardingStatus: u.onboardingStatus,
        createdAt: u.createdAt ? u.createdAt.toISOString() : undefined,
        suspendedAt: u.suspendedAt ? u.suspendedAt.toISOString() : null,
        initialCapital: Number(u.initialCapital ?? 0),
        accountGrowth: Number(u.accountGrowth ?? 0),
    }));

    const formatPortfolioNumber = (value: number | null | undefined) => Number(value ?? 0).toFixed(2);

    return (
        <div className="min-h-screen bg-gradient-to-b from-qt-bg via-qt-matte to-qt-darker text-white p-4 sm:p-6 lg:p-8">
            <AutoRefresh everyMs={DEFAULT_REFRESH_INTERVAL_MS} />
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-8">
                <div>
                    <h1 className="text-3xl font-serif text-qt-gold uppercase tracking-widest">User Management</h1>
                    <p className="text-sm text-neutral-400 mt-2">Update roles, verification, and portfolio balances.</p>
                </div>
                <Link href="/admin" className="text-xs font-bold uppercase tracking-widest text-qt-gold hover:text-white transition-colors">
                    Back
                </Link>
            </div>

            <div className="bg-qt-dark/50 border border-qt-gold/20 rounded-lg p-5 mb-6">
                <h2 className="text-xs font-bold uppercase tracking-widest text-qt-gold mb-3">Platform Profit Rate</h2>
                <form
                    action={async (formData) => {
                        "use server";
                        const rate = Number(formData.get("globalProfitRate"));
                        await setGlobalProfitRate(rate / 100);
                    }}
                    className="flex flex-col sm:flex-row sm:items-end gap-4"
                >
                    <div className="w-full sm:w-auto">
                        <label className="block text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">
                            Global Profit Rate (%)
                        </label>
                        <input
                            name="globalProfitRate"
                            type="number"
                            step="0.01"
                            defaultValue={(globalProfitRate * 100).toFixed(2)}
                            className="w-full bg-black/30 border border-white/10 rounded px-3 py-2 text-white font-mono text-sm outline-none focus:border-qt-gold sm:w-40"
                        />
                    </div>
                    <FormSubmitButton
                        label="Update"
                        pendingLabel="Saving..."
                        className="text-xs font-bold uppercase tracking-widest text-qt-gold hover:text-white transition-colors"
                    />
                </form>
                <p className="text-[10px] text-neutral-500 mt-2">
                    Applied platform-wide: totalValue = initialCapital × (1 + userGrowth) × (1 + profitRate)
                </p>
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
                                    <div className="text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">Portfolio Value</div>
                                    <div className="text-white font-mono text-sm">{formatPortfolioNumber(u.portfolio?.totalValue)}</div>
                                </div>
                                <div className="bg-white/5 border border-white/10 rounded p-4">
                                    <div className="text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">Account Balance</div>
                                    <div className="text-white font-mono text-sm">{formatPortfolioNumber(u.portfolio?.investedCapital)}</div>
                                </div>
                                <div className="bg-white/5 border border-white/10 rounded p-4">
                                    <div className="text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">Unrealized</div>
                                    <div className="text-white font-mono text-sm">{formatPortfolioNumber(u.portfolio?.unrealizedGain)}</div>
                                </div>
                                <div className="bg-white/5 border border-white/10 rounded p-4">
                                    <div className="text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">Growth</div>
                                    <div className="text-white font-mono text-sm">{formatPortfolioNumber(u.portfolio?.annualizedReturn)}%</div>
                                </div>
                                <div className="bg-qt-gold/5 border border-qt-gold/20 rounded p-4">
                                    <div className="text-[10px] uppercase tracking-widest text-qt-gold/60 font-bold mb-1">Initial Capital</div>
                                    <div className="text-white font-mono text-sm">{u.initialCapital.toFixed(2)}</div>
                                </div>
                                <div className="bg-qt-gold/5 border border-qt-gold/20 rounded p-4">
                                    <div className="text-[10px] uppercase tracking-widest text-qt-gold/60 font-bold mb-1">User Growth</div>
                                    <div className="text-white font-mono text-sm">{(u.accountGrowth * 100).toFixed(2)}%</div>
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
                                            <div className="text-[10px] uppercase tracking-widest font-bold text-qt-gold mb-2">Portfolio Engine</div>
                                            <div className="grid grid-cols-2 gap-3">
                                                <div>
                                                    <label className="block text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">Initial Capital (USD)</label>
                                                    <input
                                                        name="initialCapital"
                                                        type="number"
                                                        step="0.01"
                                                        defaultValue={u.initialCapital}
                                                        className="w-full bg-black/30 border border-white/10 rounded px-3 py-2 text-white font-mono text-sm outline-none focus:border-qt-gold"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">User Growth (%)</label>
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
        </div>
    );
}
