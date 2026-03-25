import Link from "next/link";
import { redirect } from "next/navigation";
import dbConnect from "@/lib/mongodb";
import { isAdminFromCookies } from "@/lib/auth";
import FundRequest from "@/models/FundRequest";
import User from "@/models/User";
import { approveWithdrawal, completeWithdrawal, rejectWithdrawal } from "./actions";
import { FormSubmitButton } from "@/components/ui/form-submit-button";
import { AutoRefresh } from "@/components/ui/auto-refresh";

export default async function AdminWithdrawalsPage() {
    if (!(await isAdminFromCookies())) {
        redirect("/dashboard");
    }

    await dbConnect();

    const requests = (await FundRequest.find({ action: "withdraw" }).sort({ createdAt: -1 }).limit(200).lean()) as unknown as Array<{
        _id: unknown;
        userId: unknown;
        amountUsd: number;
        status: "pending" | "approved" | "rejected" | "completed";
        referenceId: string;
        createdAt: Date;
    }>;

    const userIds = Array.from(new Set(requests.map((r) => String(r.userId))));
    const users = (await User.find({ _id: { $in: userIds } }).select("name email").lean()) as unknown as Array<{
        _id: unknown;
        name: string;
        email: string;
    }>;

    const userById = new Map<string, { name: string; email: string }>();
    for (const u of users) userById.set(String(u._id), { name: u.name, email: u.email });

    const formatCurrency = (val: number) =>
        new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(val);

    const pending = requests.filter((r) => r.status === "pending");
    const others = requests.filter((r) => r.status !== "pending");

    return (
        <div className="min-h-screen bg-gradient-to-b from-qt-bg via-qt-matte to-qt-darker text-white p-4 sm:p-6 lg:p-8">
            <AutoRefresh everyMs={12000} />
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-8">
                <div>
                    <h1 className="text-3xl font-serif text-qt-gold uppercase tracking-widest">Withdrawals</h1>
                    <p className="text-sm text-neutral-400 mt-2">Review withdrawal requests and update status.</p>
                </div>
                <Link href="/admin" className="text-xs font-bold uppercase tracking-widest text-qt-gold hover:text-white transition-colors">
                    Back
                </Link>
            </div>

            {requests.length === 0 ? (
                <div className="bg-white/5 border border-white/10 rounded-lg p-12 text-center text-neutral-400">
                    No withdrawal requests yet.
                </div>
            ) : (
                <div className="space-y-4">
                    {pending.length > 0 ? (
                        <div className="text-xs uppercase tracking-widest font-bold text-neutral-400">
                            Pending ({pending.length})
                        </div>
                    ) : null}

                    {pending.map((r) => {
                        const uid = String(r.userId);
                        const u = userById.get(uid);
                        return (
                            <div key={String(r._id)} className="bg-black/20 border border-white/10 rounded-lg p-6">
                                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                                    <div className="min-w-0">
                                        <div className="text-white font-semibold truncate">{u?.name || "Unknown user"}</div>
                                        <div className="text-xs text-neutral-500 font-mono truncate">{u?.email || uid}</div>

                                        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                                            <div className="bg-white/5 border border-white/10 rounded p-3">
                                                <div className="text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">Amount</div>
                                                <div className="font-mono text-white">{formatCurrency(Number(r.amountUsd || 0))}</div>
                                            </div>
                                            <div className="bg-white/5 border border-white/10 rounded p-3">
                                                <div className="text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">Status</div>
                                                <div className="font-mono text-white">{r.status}</div>
                                            </div>
                                            <div className="bg-white/5 border border-white/10 rounded p-3 sm:col-span-2">
                                                <div className="text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">Reference</div>
                                                <div className="text-qt-gold font-mono text-xs break-all select-all">{r.referenceId}</div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex gap-3">
                                        <form
                                            action={async () => {
                                                "use server";
                                                await approveWithdrawal(String(r._id));
                                            }}
                                        >
                                            <FormSubmitButton
                                                label="Approve"
                                                pendingLabel="Approving..."
                                                className="bg-qt-gold hover:bg-qt-goldBright text-black font-bold text-xs tracking-widest uppercase px-4 py-3 rounded-sm transition-colors"
                                            />
                                        </form>
                                        <form
                                            action={async () => {
                                                "use server";
                                                await rejectWithdrawal(String(r._id));
                                            }}
                                        >
                                            <FormSubmitButton
                                                label="Reject"
                                                pendingLabel="Rejecting..."
                                                className="bg-red-500/10 border border-red-500/30 text-red-400 font-bold text-xs tracking-widest uppercase px-4 py-3 rounded-sm hover:bg-red-500/20 transition-colors"
                                            />
                                        </form>
                                    </div>
                                </div>
                            </div>
                        );
                    })}

                    {others.length > 0 ? (
                        <div className="mt-10 text-xs uppercase tracking-widest font-bold text-neutral-400">
                            History ({others.length})
                        </div>
                    ) : null}

                    {others.map((r) => {
                        const uid = String(r.userId);
                        const u = userById.get(uid);
                        return (
                            <div key={String(r._id)} className="bg-black/10 border border-white/10 rounded-lg p-6">
                                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                                    <div className="min-w-0">
                                        <div className="text-white font-semibold truncate">{u?.name || "Unknown user"}</div>
                                        <div className="text-xs text-neutral-500 font-mono truncate">{u?.email || uid}</div>
                                        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                                            <div className="bg-white/5 border border-white/10 rounded p-3">
                                                <div className="text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">Amount</div>
                                                <div className="font-mono text-white">{formatCurrency(Number(r.amountUsd || 0))}</div>
                                            </div>
                                            <div className="bg-white/5 border border-white/10 rounded p-3">
                                                <div className="text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">Status</div>
                                                <div className="font-mono text-white">{r.status}</div>
                                            </div>
                                            <div className="bg-white/5 border border-white/10 rounded p-3 sm:col-span-2">
                                                <div className="text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">Reference</div>
                                                <div className="text-qt-gold font-mono text-xs break-all select-all">{r.referenceId}</div>
                                            </div>
                                        </div>
                                    </div>

                                    {r.status === "approved" ? (
                                        <form
                                            action={async () => {
                                                "use server";
                                                await completeWithdrawal(String(r._id));
                                            }}
                                        >
                                            <FormSubmitButton
                                                label="Mark Completed"
                                                pendingLabel="Completing..."
                                                className="bg-white/10 border border-white/10 text-white font-bold text-xs tracking-widest uppercase px-4 py-3 rounded-sm hover:bg-white/20 transition-colors"
                                            />
                                        </form>
                                    ) : (
                                        <div className="text-xs text-neutral-500 uppercase tracking-widest font-bold">
                                            {new Date(r.createdAt).toLocaleDateString("en-US", {
                                                month: "short",
                                                day: "2-digit",
                                                year: "numeric",
                                            })}
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
