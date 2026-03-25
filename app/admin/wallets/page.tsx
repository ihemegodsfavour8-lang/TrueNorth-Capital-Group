import dbConnect from "@/lib/mongodb";
import CompanyWallet from "@/models/CompanyWallet";
import { addWallet, deleteWallet, toggleWalletStatus } from "./actions";
import { FormSubmitButton } from "@/components/ui/form-submit-button";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdminFromCookies } from "@/lib/auth";

export default async function AdminWalletsPage() {
    if (!(await isAdminFromCookies())) {
        redirect("/dashboard");
    }
    await dbConnect();

    const wallets = (await CompanyWallet.find({}).lean()) as unknown as Array<{
        _id: unknown;
        asset: string;
        network: string;
        address: string;
        isActive?: boolean;
    }>;

    return (
        <div className="min-h-screen bg-gradient-to-b from-qt-bg via-qt-matte to-qt-darker text-white p-4 sm:p-6 lg:p-8">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-8">
                <h1 className="text-3xl font-serif text-qt-gold uppercase tracking-widest">Manage Deposit Wallets</h1>
                <Link href="/admin" className="text-xs font-bold uppercase tracking-widest text-qt-gold hover:text-white transition-colors">
                    Back
                </Link>
            </div>

            <div className="bg-qt-dark/50 border border-white/10 rounded-lg p-6 mb-8">
                <h2 className="text-xl font-bold mb-4">Add New Wallet</h2>
                <form action={addWallet} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                    <div>
                        <label className="block text-sm text-neutral-400 mb-1">Asset</label>
                        <select name="asset" required className="w-full bg-white/5 border border-white/10 rounded px-4 py-2 text-white outline-none focus:border-qt-gold">
                            <option value="USDT">USDT</option>
                            <option value="BTC">Bitcoin (BTC)</option>
                            <option value="ETH">Ethereum (ETH)</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm text-neutral-400 mb-1">Network</label>
                        <input type="text" name="network" placeholder="e.g., TRC20, ERC20" required className="w-full bg-white/5 border border-white/10 rounded px-4 py-2 text-white outline-none focus:border-qt-gold" />
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-sm text-neutral-400 mb-1">Wallet Address</label>
                        <div className="flex gap-2">
                            <input type="text" name="address" placeholder="Enter wallet address" required className="flex-1 bg-white/5 border border-white/10 rounded px-4 py-2 text-white outline-none focus:border-qt-gold font-mono text-sm" />
                            <FormSubmitButton
                                label="Add"
                                pendingLabel="Adding..."
                                className="bg-qt-gold text-black px-6 py-2 rounded font-semibold hover:bg-yellow-500 transition-colors"
                            />
                        </div>
                    </div>
                </form>
            </div>

            <div className="space-y-4">
                <h2 className="text-xl font-bold mb-4">Active Wallets</h2>
                {wallets.length === 0 ? (
                    <p className="text-neutral-500">No wallets configured yet.</p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {wallets.map((wallet) => (
                            <div key={String(wallet._id)} className="bg-white/5 border border-white/10 rounded-lg p-6 relative group">
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-2xl font-bold text-white">{wallet.asset}</span>
                                            <span className={`text-xs px-2 py-1 rounded-full ${wallet.isActive ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                                                {wallet.isActive ? 'Active' : 'Inactive'}
                                            </span>
                                        </div>
                                        <p className="text-sm text-neutral-400 uppercase tracking-wider">{wallet.network}</p>
                                    </div>
                                    <form action={deleteWallet.bind(null, String(wallet._id))}>
                                        <FormSubmitButton
                                            label="Delete"
                                            pendingLabel="Deleting..."
                                            className="text-neutral-500 hover:text-red-400 transition-colors text-xs font-bold uppercase tracking-widest"
                                        />
                                    </form>
                                </div>
                                <div className="bg-black/30 p-3 rounded border border-white/5 font-mono text-xs text-neutral-300 break-all mb-4">
                                    {wallet.address}
                                </div>
                                
                                <form action={toggleWalletStatus.bind(null, String(wallet._id), !wallet.isActive)}>
                                    <FormSubmitButton
                                        label={wallet.isActive ? "Deactivate" : "Activate"}
                                        pendingLabel="Updating..."
                                        className={`w-full py-2 rounded text-sm font-semibold transition-colors ${wallet.isActive ? 'bg-white/10 hover:bg-white/20 text-white' : 'bg-qt-gold hover:bg-yellow-500 text-black'}`}
                                    />
                                </form>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
