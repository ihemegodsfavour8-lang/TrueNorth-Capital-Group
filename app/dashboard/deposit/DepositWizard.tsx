"use client";

import { useMemo, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Icons } from "@/components/ui/icons";

type Wallet = {
    _id: string;
    asset: string;
    network: string;
    address: string;
};

type FundingSettings = {
    eTransferEmail: string;
    eTransferQuestion: string;
    eTransferAnswer: string;
};

export function DepositWizard(props: { wallets: Wallet[]; funding: FundingSettings | null }) {
    const [step, setStep] = useState<1 | 2 | 3>(1);
    const [amount, setAmount] = useState("");
    const [paymentMethod, setPaymentMethod] = useState<"crypto" | "etransfer">("crypto");

    const [selectedAsset, setSelectedAsset] = useState<string>(props.wallets[0]?.asset || "");
    const [selectedNetwork, setSelectedNetwork] = useState<string>(props.wallets[0]?.network || "");
    const [txHash, setTxHash] = useState("");
    const [note, setNote] = useState("");

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
    const [referenceId, setReferenceId] = useState<string | null>(null);

    const amountUsd = Number(amount);

    const wallets = props.wallets;
    const availableAssets = useMemo(() => Array.from(new Set(wallets.map((w) => w.asset))), [wallets]);
    const availableNetworks = useMemo(
        () => wallets.filter((w) => w.asset === selectedAsset),
        [selectedAsset, wallets]
    );

    const currentNetwork =
        selectedNetwork && availableNetworks.find((n) => n.network === selectedNetwork)
            ? selectedNetwork
            : availableNetworks[0]?.network || "";

    const activeWallet = availableNetworks.find((w) => w.network === currentNetwork);

    const formatCurrency = (val: number) =>
        new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(val);

    const handleCopy = async (text: string) => {
        try {
            await navigator.clipboard.writeText(text);
        } catch {
            // ignore
        }
    };

    const nextFromAmount = () => {
        setMessage(null);
        setReferenceId(null);
        if (!Number.isFinite(amountUsd) || amountUsd <= 0) {
            setMessage({ type: "error", text: "Enter a valid amount" });
            return;
        }
        setStep(2);
    };

    const nextFromMethod = () => {
        setMessage(null);
        setReferenceId(null);
        setStep(3);
    };

    const submitCrypto = async () => {
        setIsSubmitting(true);
        setMessage(null);
        setReferenceId(null);
        try {
            if (!txHash.trim()) {
                setMessage({ type: "error", text: "Please enter a valid Transaction Hash" });
                return;
            }
            if (!selectedAsset || !currentNetwork) {
                setMessage({ type: "error", text: "Select an asset and network" });
                return;
            }

            const res = await fetch("/api/deposit/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    asset: selectedAsset,
                    network: currentNetwork,
                    txHash: txHash.trim(),
                }),
            });

            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(data.message || "Deposit submission failed");
            }

            setTxHash("");
            setMessage({ type: "success", text: data.message || "Deposit submitted for review." });
        } catch (err: unknown) {
            setMessage({ type: "error", text: err instanceof Error ? err.message : "Deposit submission failed" });
        } finally {
            setIsSubmitting(false);
        }
    };

    const submitEtransfer = async () => {
        setIsSubmitting(true);
        setMessage(null);
        setReferenceId(null);
        try {
            const res = await fetch("/api/deposit/etransfer", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ amountUsd, note }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(data.message || "E-transfer request failed");
            }
            setReferenceId(String(data.referenceId || ""));
            setMessage({ type: "success", text: data.message || "E-transfer request submitted." });
        } catch (err: unknown) {
            setMessage({ type: "error", text: err instanceof Error ? err.message : "E-transfer request failed" });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="space-y-8">
            <div className="bg-qt-dark/50 border border-white/10 rounded-lg p-8 shadow-soft">
                <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
                    <h2 className="text-lg font-bold uppercase tracking-widest text-white">Make a Deposit</h2>
                    <div className="text-xs text-neutral-500 uppercase tracking-widest font-bold">Step {step} / 3</div>
                </div>

                {message ? (
                    <div
                        className={`mb-6 p-4 rounded-sm border text-sm ${
                            message.type === "success"
                                ? "bg-green-500/10 border-green-500/30 text-green-400"
                                : "bg-red-500/10 border-red-500/30 text-red-400"
                        }`}
                    >
                        {message.text}
                        {referenceId ? (
                            <div className="mt-2 text-xs text-neutral-300">
                                Reference: <span className="font-mono text-qt-gold">{referenceId}</span>
                            </div>
                        ) : null}
                    </div>
                ) : null}

                {step === 1 ? (
                    <div className="space-y-6">
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-2">
                                Deposit Amount (USD)
                            </label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white font-serif text-xl">
                                    $
                                </span>
                                <input
                                    type="number"
                                    required
                                    className="w-full h-14 pl-10 pr-4 rounded-sm border border-white/10 bg-qt-matte focus:border-qt-gold focus:ring-1 focus:ring-qt-gold outline-none text-white font-mono text-xl transition-colors"
                                    placeholder="0.00"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    disabled={isSubmitting}
                                />
                            </div>
                            <div className="mt-2 text-xs text-neutral-500">
                                You&apos;ll confirm the payment method on the next step.
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={nextFromAmount}
                            className="w-full bg-qt-gold hover:bg-qt-goldBright text-black font-bold text-sm tracking-widest uppercase py-4 rounded-sm transition-colors"
                        >
                            Continue
                        </button>
                    </div>
                ) : null}

                {step === 2 ? (
                    <div className="space-y-6">
                        <div className="bg-black/20 border border-white/10 rounded-lg p-5">
                            <div className="text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-2">
                                Amount
                            </div>
                            <div className="text-white font-mono text-lg">{formatCurrency(amountUsd)}</div>
                        </div>

                        <div>
                            <div className="text-xs font-bold uppercase tracking-widest text-neutral-400 mb-3">
                                Select Payment Method
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <button
                                    type="button"
                                    onClick={() => setPaymentMethod("crypto")}
                                    className={`p-5 rounded-lg border transition-colors text-left ${
                                        paymentMethod === "crypto"
                                            ? "bg-qt-gold/10 border-qt-gold/40"
                                            : "bg-white/5 border-white/10 hover:border-white/30"
                                    }`}
                                >
                                    <div className="text-white font-semibold">Crypto</div>
                                    <div className="text-sm text-neutral-400 mt-1">Pay using USDT/BTC/ETH wallets</div>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setPaymentMethod("etransfer")}
                                    className={`p-5 rounded-lg border transition-colors text-left ${
                                        paymentMethod === "etransfer"
                                            ? "bg-qt-gold/10 border-qt-gold/40"
                                            : "bg-white/5 border-white/10 hover:border-white/30"
                                    }`}
                                >
                                    <div className="text-white font-semibold">E-Transfer</div>
                                    <div className="text-sm text-neutral-400 mt-1">Send to the company e-transfer email</div>
                                </button>
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3">
                            <button
                                type="button"
                                onClick={() => setStep(1)}
                                className="px-6 py-3 border border-white/20 text-neutral-300 rounded hover:bg-white/5 transition-colors"
                            >
                                Back
                            </button>
                            <button
                                type="button"
                                onClick={nextFromMethod}
                                className="flex-1 bg-qt-gold hover:bg-qt-goldBright text-black font-bold text-sm tracking-widest uppercase py-3 rounded-sm transition-colors"
                            >
                                Continue
                            </button>
                        </div>
                    </div>
                ) : null}

                {step === 3 ? (
                    <div className="space-y-8">
                        <div className="bg-black/20 border border-white/10 rounded-lg p-5 flex items-center justify-between gap-4">
                            <div>
                                <div className="text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">
                                    Amount
                                </div>
                                <div className="text-white font-mono text-lg">{formatCurrency(amountUsd)}</div>
                            </div>
                            <div className="text-xs uppercase tracking-widest font-bold text-neutral-500">
                                {paymentMethod === "crypto" ? "Crypto" : "E-Transfer"}
                            </div>
                        </div>

                        {paymentMethod === "crypto" ? (
                            wallets.length === 0 ? (
                                <div className="bg-white/5 border border-white/10 rounded-lg p-8 text-neutral-400">
                                    No crypto wallets are active. Ask admin to enable wallets in Admin → Deposit Addresses.
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                    <div className="space-y-6">
                                        <div>
                                            <label className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-2">
                                                Cryptocurrency
                                            </label>
                                            <div className="grid grid-cols-3 gap-2">
                                                {availableAssets.map((asset) => (
                                                    <button
                                                        key={asset}
                                                        type="button"
                                                        onClick={() => {
                                                            setSelectedAsset(asset);
                                                            const firstNetwork = wallets.find((w) => w.asset === asset)?.network || "";
                                                            setSelectedNetwork(firstNetwork);
                                                        }}
                                                        className={`py-3 rounded border font-semibold tracking-wider transition-colors ${
                                                            selectedAsset === asset
                                                                ? "bg-qt-gold border-qt-gold text-black"
                                                                : "bg-white/5 border-white/10 text-neutral-400 hover:border-white/30"
                                                        }`}
                                                    >
                                                        {asset}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-2">
                                                Network
                                            </label>
                                            <div className="grid grid-cols-2 gap-2">
                                                {availableNetworks.map((w) => (
                                                    <button
                                                        key={w.network}
                                                        type="button"
                                                        onClick={() => setSelectedNetwork(w.network)}
                                                        className={`py-2 rounded border text-xs transition-colors ${
                                                            currentNetwork === w.network
                                                                ? "bg-white/20 border-white/30 text-white"
                                                                : "bg-transparent border-white/10 text-neutral-500 hover:border-white/30"
                                                        }`}
                                                    >
                                                        {w.network}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="bg-qt-dark/50 border border-white/10 rounded-lg p-6">
                                            <h3 className="text-sm font-bold uppercase tracking-widest text-white mb-4">
                                                Verify Payment
                                            </h3>
                                            <p className="text-sm text-neutral-400 mb-4">
                                                After sending funds, paste the transaction hash (TxID) below. The system will verify on-chain then submit for admin approval.
                                            </p>
                                            <div className="space-y-4">
                                                <input
                                                    type="text"
                                                    placeholder="Enter TxHash..."
                                                    value={txHash}
                                                    onChange={(e) => setTxHash(e.target.value)}
                                                    className="w-full bg-white/5 border border-white/10 rounded px-4 py-3 text-white outline-none focus:border-qt-gold font-mono text-sm"
                                                    disabled={isSubmitting}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={submitCrypto}
                                                    disabled={isSubmitting || !txHash.trim()}
                                                    className="w-full bg-qt-gold text-black py-3 rounded font-bold uppercase tracking-widest hover:bg-yellow-500 transition-colors shadow-glow disabled:opacity-50 flex items-center justify-center"
                                                >
                                                    {isSubmitting ? <span className="animate-spin mr-2">⏳</span> : null}
                                                    Submit & Verify
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    {activeWallet ? (
                                        <div className="bg-qt-dark border border-white/10 rounded-lg p-8 h-fit sticky top-24">
                                            <h3 className="text-xl font-bold mb-2 text-white text-center tracking-wide">
                                                Send Funds
                                            </h3>
                                            <p className="text-sm text-neutral-500 text-center mb-8">
                                                Send funds to this <strong className="text-white">{activeWallet.asset} ({activeWallet.network})</strong> address.
                                            </p>

                                            <div className="flex justify-center mb-8">
                                                <div className="bg-white p-4 rounded-xl shadow-2xl">
                                                    <QRCodeSVG value={activeWallet.address} size={200} />
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <p className="text-xs text-neutral-500 uppercase tracking-widest font-semibold ml-1">
                                                    Deposit Address
                                                </p>
                                                <div className="flex items-center gap-2 bg-black/40 border border-white/5 p-3 rounded">
                                                    <span className="flex-1 font-mono text-xs text-qt-gold break-all select-all">
                                                        {activeWallet.address}
                                                    </span>
                                                    <button
                                                        onClick={() => handleCopy(activeWallet.address)}
                                                        className="p-2 text-neutral-400 hover:text-white hover:bg-white/10 rounded transition-colors"
                                                        type="button"
                                                    >
                                                        <Icons.copy className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="mt-6 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded text-xs text-yellow-500/80">
                                                <strong>Warning:</strong> Only send <strong>{activeWallet.asset}</strong> on the <strong>{activeWallet.network}</strong> network to this address.
                                            </div>
                                        </div>
                                    ) : null}
                                </div>
                            )
                        ) : (
                            <div className="space-y-6">
                                <div className="bg-qt-dark/50 border border-white/10 rounded-lg p-6">
                                    <h3 className="text-sm font-bold uppercase tracking-widest text-white mb-4">E-Transfer Details</h3>
                                    <div className="space-y-4">
                                        <div>
                                            <div className="text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-2">Email</div>
                                            <div className="flex items-center gap-2 bg-black/40 border border-white/5 p-3 rounded">
                                                <span className="flex-1 text-white font-mono text-sm break-all select-all">
                                                    {props.funding?.eTransferEmail || "Not configured"}
                                                </span>
                                                {props.funding?.eTransferEmail ? (
                                                    <button
                                                        onClick={() => handleCopy(props.funding!.eTransferEmail)}
                                                        className="p-2 text-neutral-400 hover:text-white hover:bg-white/10 rounded transition-colors"
                                                        type="button"
                                                    >
                                                        <Icons.copy className="w-4 h-4" />
                                                    </button>
                                                ) : null}
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="bg-black/40 border border-white/5 rounded p-4">
                                                <div className="text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-2">Question</div>
                                                <div className="text-white text-sm">{props.funding?.eTransferQuestion || "Not configured"}</div>
                                            </div>
                                            <div className="bg-black/40 border border-white/5 rounded p-4">
                                                <div className="text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-2">Answer</div>
                                                <div className="flex items-center gap-2">
                                                    <div className="flex-1 text-white text-sm font-mono break-all select-all">
                                                        {props.funding?.eTransferAnswer || "Not configured"}
                                                    </div>
                                                    {props.funding?.eTransferAnswer ? (
                                                        <button
                                                            onClick={() => handleCopy(props.funding!.eTransferAnswer)}
                                                            className="p-2 text-neutral-400 hover:text-white hover:bg-white/10 rounded transition-colors"
                                                            type="button"
                                                        >
                                                            <Icons.copy className="w-4 h-4" />
                                                        </button>
                                                    ) : null}
                                                </div>
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-2">
                                                Note (optional)
                                            </label>
                                            <input
                                                value={note}
                                                onChange={(e) => setNote(e.target.value)}
                                                className="w-full bg-white/5 border border-white/10 rounded px-4 py-3 text-white outline-none focus:border-qt-gold text-sm"
                                                placeholder="Any extra details for admin review"
                                                disabled={isSubmitting}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={submitEtransfer}
                                    disabled={isSubmitting || !props.funding?.eTransferEmail}
                                    className="w-full bg-qt-gold hover:bg-qt-goldBright text-black font-bold text-sm tracking-widest uppercase py-4 rounded-sm transition-colors disabled:opacity-50"
                                >
                                    {isSubmitting ? "Submitting..." : "Submit E-Transfer Request"}
                                </button>
                            </div>
                        )}

                        <div className="flex flex-col sm:flex-row gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => setStep(2)}
                                className="px-6 py-3 border border-white/20 text-neutral-300 rounded hover:bg-white/5 transition-colors"
                            >
                                Back
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setStep(1);
                                    setTxHash("");
                                    setNote("");
                                    setMessage(null);
                                    setReferenceId(null);
                                }}
                                className="flex-1 bg-white/10 border border-white/10 text-white rounded hover:bg-white/20 transition-colors px-6 py-3"
                            >
                                Start New Deposit
                            </button>
                        </div>
                    </div>
                ) : null}
            </div>
        </div>
    );
}

