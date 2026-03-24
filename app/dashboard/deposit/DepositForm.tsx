"use client";

import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Icons } from "@/components/ui/icons";

interface Wallet {
    _id: string;
    asset: string;
    network: string;
    address: string;
}

export function DepositForm({ wallets }: { wallets: Wallet[] }) {
    const [selectedAsset, setSelectedAsset] = useState<string>(wallets[0]?.asset || "");
    const [selectedNetwork, setSelectedNetwork] = useState<string>("");
    const [txHash, setTxHash] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    // Filter networks based on selected asset
    const availableNetworks = wallets.filter(w => w.asset === selectedAsset);
    
    // Auto-select network if none selected or if asset changed
    const currentNetwork = selectedNetwork && availableNetworks.find(n => n.network === selectedNetwork) 
        ? selectedNetwork 
        : availableNetworks[0]?.network || "";

    const activeWallet = availableNetworks.find(w => w.network === currentNetwork);

    const handleCopy = (text: string) => {
        navigator.clipboard.writeText(text);
        // Could add a toast notification here
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage(null);
        
        if (!txHash.trim()) {
            setMessage({ type: 'error', text: 'Please enter a valid Transaction Hash' });
            return;
        }

        setIsSubmitting(true);
        try {
            const res = await fetch("/api/deposit/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    asset: selectedAsset,
                    network: currentNetwork,
                    txHash: txHash.trim(),
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || "Verification failed");
            }

            setMessage({
                type: "success",
                text: res.status === 202 ? data.message || "Deposit submitted." : data.message || "Deposit submitted.",
            });
            setTxHash(""); // Clear input on success
        } catch (err: unknown) {
            setMessage({ type: 'error', text: err instanceof Error ? err.message : "Verification failed" });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
                <div className="bg-qt-dark/50 border border-white/10 rounded-lg p-6">
                    <h2 className="text-xl font-bold mb-6 text-white tracking-wide">1. Select Asset</h2>
                    
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm text-neutral-400 mb-2 font-medium">Cryptocurrency</label>
                            <div className="grid grid-cols-3 gap-2">
                                {Array.from(new Set(wallets.map(w => w.asset))).map(asset => (
                                    <button
                                        key={asset}
                                        type="button"
                                        onClick={() => setSelectedAsset(asset)}
                                        className={`py-3 rounded border font-semibold tracking-wider transition-colors ${selectedAsset === asset ? 'bg-qt-gold border-qt-gold text-black' : 'bg-white/5 border-white/10 text-neutral-400 hover:border-white/30'}`}
                                    >
                                        {asset}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm text-neutral-400 mb-2 font-medium">Network</label>
                            <div className="grid grid-cols-2 gap-2">
                                {availableNetworks.map(w => (
                                    <button
                                        key={w.network}
                                        type="button"
                                        onClick={() => setSelectedNetwork(w.network)}
                                        className={`py-2 rounded border text-sm transition-colors ${currentNetwork === w.network ? 'bg-white/20 border-white/30 text-white' : 'bg-transparent border-white/10 text-neutral-500 hover:border-white/30'}`}
                                    >
                                        {w.network}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-qt-dark/50 border border-white/10 rounded-lg p-6">
                    <h2 className="text-xl font-bold mb-6 text-white tracking-wide">3. Verify Deposit</h2>
                    <p className="text-sm text-neutral-400 mb-4">After sending the funds, please paste the Transaction Hash (TxID) below so our system can automatically verify and credit your account.</p>
                    
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <input
                                type="text"
                                placeholder="Enter TxHash..."
                                value={txHash}
                                onChange={(e) => setTxHash(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded px-4 py-3 text-white outline-none focus:border-qt-gold font-mono text-sm"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={isSubmitting || !txHash.trim()}
                            className="w-full bg-qt-gold text-black py-3 rounded font-bold uppercase tracking-widest hover:bg-yellow-500 transition-colors shadow-glow disabled:opacity-50 flex items-center justify-center"
                        >
                            {isSubmitting ? (
                                <span className="animate-spin mr-2">⏳</span>
                            ) : null}
                            Verify Payment
                        </button>
                    </form>

                    {message && (
                        <div className={`mt-4 p-4 rounded text-sm ${message.type === 'success' ? 'bg-green-500/10 border border-green-500/30 text-green-400' : 'bg-red-500/10 border border-red-500/30 text-red-400'}`}>
                            {message.text}
                        </div>
                    )}
                </div>
            </div>

            <div>
                {activeWallet && (
                    <div className="bg-qt-dark border border-white/10 rounded-lg p-8 sticky top-24">
                        <h2 className="text-xl font-bold mb-2 text-white text-center tracking-wide">2. Send Funds</h2>
                        <p className="text-sm text-neutral-500 text-center mb-8">Send exactly the amount you wish to invest to this <strong className="text-white">{activeWallet.asset} ({activeWallet.network})</strong> address.</p>
                        
                        <div className="flex justify-center mb-8">
                            <div className="bg-white p-4 rounded-xl shadow-2xl">
                                <QRCodeSVG value={activeWallet.address} size={200} />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <p className="text-xs text-neutral-500 uppercase tracking-widest font-semibold ml-1">Deposit Address</p>
                            <div className="flex items-center gap-2 bg-black/40 border border-white/5 p-3 rounded">
                                <span className="flex-1 font-mono text-xs text-qt-gold break-all select-all">
                                    {activeWallet.address}
                                </span>
                                <button 
                                    onClick={() => handleCopy(activeWallet.address)}
                                    className="p-2 text-neutral-400 hover:text-white hover:bg-white/10 rounded transition-colors"
                                    title="Copy Address"
                                >
                                    <Icons.copy className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                        
                        <div className="mt-6 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded text-xs text-yellow-500/80">
                            <strong>Warning:</strong> Only send <strong>{activeWallet.asset}</strong> on the <strong>{activeWallet.network}</strong> network to this address. Sending any other asset will result in permanent loss.
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
