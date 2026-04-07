import Link from "next/link";
import { redirect } from "next/navigation";
import dbConnect from "@/lib/mongodb";
import { isAdminFromCookies } from "@/lib/auth";
import User from "@/models/User";
import Transaction from "@/models/Transaction";
import { adminCreateTransaction, adminReverseTransaction } from "./actions";
import { FormSubmitButton } from "@/components/ui/form-submit-button";

type AdminTxn = {
    refId: string;
    date: string;
    type: string;
    asset: string;
    amount: number;
    status: string;
    isPositive: boolean;
    userId: string;
};

export default async function AdminTransactionsPage() {
    if (!(await isAdminFromCookies())) {
        redirect("/admin/login");
    }

    await dbConnect();

    const users = (await User.find({}).select("name email").sort({ createdAt: -1 }).lean()) as unknown as Array<{
        _id: unknown;
        name: string;
        email: string;
    }>;

    const userById = new Map<string, { name: string; email: string }>();
    for (const u of users) userById.set(String(u._id), { name: u.name, email: u.email });

    const txns = (await Transaction.find({}).sort({ date: -1 }).limit(200).lean()) as unknown as Array<{
        userId: unknown;
        refId: string;
        date: Date;
        type: string;
        asset: string;
        amount: number;
        status: string;
        isPositive: boolean;
    }>;

    const rows: AdminTxn[] = txns.map((t) => ({
        userId: String(t.userId),
        refId: t.refId,
        date: t.date.toISOString(),
        type: t.type,
        asset: t.asset,
        amount: Number(t.amount),
        status: t.status,
        isPositive: Boolean(t.isPositive),
    }));

    const formatCurrency = (val: number) =>
        new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", signDisplay: "never" }).format(
            Math.abs(val)
        );

    return (
        <div className="min-h-screen bg-gradient-to-b from-qt-bg via-qt-matte to-qt-darker text-white p-4 sm:p-6 lg:p-8">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-8">
                <div>
                    <h1 className="text-3xl font-serif text-qt-gold uppercase tracking-widest">Transaction Management</h1>
                    <p className="text-sm text-neutral-400 mt-2">Review ledger and create admin adjustments.</p>
                </div>
                <Link href="/admin" className="text-xs font-bold uppercase tracking-widest text-qt-gold hover:text-white transition-colors">
                    Back
                </Link>
            </div>

            <div className="bg-qt-dark/50 border border-white/10 rounded-lg p-5 mb-8 sm:p-6">
                <h2 className="text-xl font-bold mb-4 uppercase tracking-widest">Create Transaction</h2>
                <form action={async (formData) => {
                    "use server";
                    const userId = String(formData.get("userId") || "");
                    const type = String(formData.get("type") || "Admin Adjustment");
                    const asset = String(formData.get("asset") || "Balance Adjustment");
                    const amountUsd = Number(formData.get("amountUsd"));
                    const direction = String(formData.get("direction") || "credit");
                    await adminCreateTransaction({
                        userId,
                        type,
                        asset,
                        amountUsd,
                        isPositive: direction === "credit",
                    });
                }} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
                    <div>
                        <label className="block text-sm text-neutral-400 mb-1">User</label>
                        <select name="userId" required className="w-full bg-white/5 border border-white/10 rounded px-4 py-2 text-white outline-none focus:border-qt-gold">
                            {users.map((u) => (
                                <option key={String(u._id)} value={String(u._id)}>
                                    {u.name} ({u.email})
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm text-neutral-400 mb-1">Direction</label>
                        <select name="direction" required className="w-full bg-white/5 border border-white/10 rounded px-4 py-2 text-white outline-none focus:border-qt-gold">
                            <option value="credit">Credit (+)</option>
                            <option value="debit">Debit (-)</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm text-neutral-400 mb-1">Amount (USD)</label>
                        <input name="amountUsd" required placeholder="e.g. 250" className="w-full bg-white/5 border border-white/10 rounded px-4 py-2 text-white outline-none focus:border-qt-gold font-mono text-sm" />
                    </div>
                    <div>
                        <label className="block text-sm text-neutral-400 mb-1">Type</label>
                        <input name="type" defaultValue="Admin Adjustment" className="w-full bg-white/5 border border-white/10 rounded px-4 py-2 text-white outline-none focus:border-qt-gold text-sm" />
                    </div>
                    <div>
                        <label className="block text-sm text-neutral-400 mb-1">Memo</label>
                        <div className="flex flex-col gap-2 sm:flex-row">
                            <input name="asset" placeholder="Reason / memo" className="flex-1 bg-white/5 border border-white/10 rounded px-4 py-2 text-white outline-none focus:border-qt-gold text-sm" />
                            <FormSubmitButton
                                label="Create"
                                pendingLabel="Creating..."
                                className="btn-primary w-full sm:w-auto"
                            />
                        </div>
                    </div>
                </form>
            </div>

            <div className="bg-qt-dark/50 border border-white/10 rounded-lg overflow-hidden">
                <div className="w-full overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-white/10 text-[10px] uppercase tracking-widest text-neutral-500 font-bold bg-qt-matte/50">
                                <th className="p-5 font-semibold">Date</th>
                                <th className="p-5 font-semibold">User</th>
                                <th className="p-5 font-semibold">Type</th>
                                <th className="p-5 font-semibold">Memo</th>
                                <th className="p-5 font-semibold text-right">Amount</th>
                                <th className="p-5 font-semibold">Status</th>
                                <th className="p-5 font-semibold text-right">Ref ID</th>
                                <th className="p-5 font-semibold text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="text-sm">
                            {rows.map((txn) => {
                                const u = userById.get(txn.userId);
                                return (
                                    <tr key={txn.refId} className="border-b border-white/5">
                                        <td className="p-5 text-neutral-300 font-mono text-xs">
                                            {new Date(txn.date).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" })}
                                        </td>
                                        <td className="p-5">
                                            <div className="text-white font-medium">{u?.name || "Unknown"}</div>
                                            <div className="text-xs text-neutral-500 font-mono">{u?.email || txn.userId}</div>
                                        </td>
                                        <td className="p-5 text-white font-medium">{txn.type}</td>
                                        <td className="p-5 text-neutral-400">{txn.asset}</td>
                                        <td className={`p-5 text-right font-mono font-medium ${txn.isPositive ? "text-green-400" : "text-white"}`}>
                                            {txn.isPositive ? "+" : "-"}{formatCurrency(txn.amount)}
                                        </td>
                                        <td className="p-5 text-neutral-400">{txn.status}</td>
                                        <td className="p-5 text-right text-neutral-500 font-mono text-[10px]">{txn.refId}</td>
                                        <td className="p-5 text-right">
                                            {String(txn.type || "").toLowerCase().includes("admin") ? (
                                                <form action={async () => {
                                                    "use server";
                                                    await adminReverseTransaction(txn.refId);
                                                }}>
                                                    <FormSubmitButton
                                                        label="Reverse"
                                                        pendingLabel="Reversing..."
                                                        className="text-xs font-bold uppercase tracking-widest text-qt-gold hover:text-white transition-colors"
                                                    />
                                                </form>
                                            ) : (
                                                <span className="text-xs text-neutral-600">—</span>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
