import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdminFromCookies } from "@/lib/auth";

export default async function AdminHomePage() {
    if (!(await isAdminFromCookies())) {
        redirect("/admin/login");
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-qt-bg via-qt-matte to-qt-darker text-white p-4 sm:p-6 lg:p-8 relative overflow-hidden">
            <div className="pointer-events-none absolute -top-44 -left-44 w-[560px] h-[560px] bg-qt-goldBright/20 rounded-full blur-[120px]" />
            <div className="pointer-events-none absolute -top-60 -right-60 w-[760px] h-[760px] bg-white/10 rounded-full blur-[140px]" />
            <h1 className="text-3xl font-serif text-qt-gold mb-8 uppercase tracking-widest">Admin Console</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Link
                    href="/admin/users"
                    className="bg-qt-dark/50 border border-white/10 rounded-lg p-6 hover:border-white/20 transition-colors"
                >
                    <h2 className="text-lg font-bold mb-2 uppercase tracking-widest">Users</h2>
                    <p className="text-sm text-neutral-400">Manage users, roles, and balances.</p>
                </Link>

                <Link
                    href="/admin/transactions"
                    className="bg-qt-dark/50 border border-white/10 rounded-lg p-6 hover:border-white/20 transition-colors"
                >
                    <h2 className="text-lg font-bold mb-2 uppercase tracking-widest">Transactions</h2>
                    <p className="text-sm text-neutral-400">Review ledger and create adjustments.</p>
                </Link>

                <Link
                    href="/admin/deposits"
                    className="bg-qt-dark/50 border border-white/10 rounded-lg p-6 hover:border-white/20 transition-colors"
                >
                    <h2 className="text-lg font-bold mb-2 uppercase tracking-widest">Deposits</h2>
                    <p className="text-sm text-neutral-400">Approve verified deposits before crediting.</p>
                </Link>

                <Link
                    href="/admin/withdrawals"
                    className="bg-qt-dark/50 border border-white/10 rounded-lg p-6 hover:border-white/20 transition-colors"
                >
                    <h2 className="text-lg font-bold mb-2 uppercase tracking-widest">Withdrawals</h2>
                    <p className="text-sm text-neutral-400">Review withdrawal requests and mark completion.</p>
                </Link>

                <Link
                    href="/admin/portfolio"
                    className="bg-qt-dark/50 border border-white/10 rounded-lg p-6 hover:border-white/20 transition-colors"
                >
                    <h2 className="text-lg font-bold mb-2 uppercase tracking-widest">Allocations & Updates</h2>
                    <p className="text-sm text-neutral-400">Edit asset allocations and manager messages.</p>
                </Link>

                <Link
                    href="/admin/wallets"
                    className="bg-qt-dark/50 border border-white/10 rounded-lg p-6 hover:border-white/20 transition-colors"
                >
                    <h2 className="text-lg font-bold mb-2 uppercase tracking-widest">Deposit Addresses</h2>
                    <p className="text-sm text-neutral-400">Set and activate receiving wallets.</p>
                </Link>

                <Link
                    href="/admin/funding"
                    className="bg-qt-dark/50 border border-white/10 rounded-lg p-6 hover:border-white/20 transition-colors"
                >
                    <h2 className="text-lg font-bold mb-2 uppercase tracking-widest">Payment Methods</h2>
                    <p className="text-sm text-neutral-400">Configure e-transfer details.</p>
                </Link>

                <Link
                    href="/admin/kyc"
                    className="bg-qt-dark/50 border border-white/10 rounded-lg p-6 hover:border-white/20 transition-colors"
                >
                    <h2 className="text-lg font-bold mb-2 uppercase tracking-widest">KYC</h2>
                    <p className="text-sm text-neutral-400">Approve or reject verification submissions.</p>
                </Link>
            </div>
        </div>
    );
}
