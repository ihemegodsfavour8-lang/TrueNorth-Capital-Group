"use client";

import { useState } from "react";
import { useEffect } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Icons } from "@/components/ui/icons";

type FundRequest = {
    _id: string;
    action: "add" | "withdraw" | "reinvest";
    amountUsd: number;
    status: "pending" | "approved" | "rejected" | "completed";
    referenceId: string;
    createdAt: string;
};

type PortfolioOverview = {
    totalValue: number;
    investedCapital: number;
};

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

export default function CapitalPage() {
    const [action, setAction] = useState<"add" | "withdraw" | "reinvest">("add");
    const [addFlowStep, setAddFlowStep] = useState<1 | 2 | 3>(1);
    const [isDepositModalOpen, setIsDepositModalOpen] = useState(false);
    const [amount, setAmount] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
    const [referenceId, setReferenceId] = useState<string | null>(null);
    const [requests, setRequests] = useState<FundRequest[]>([]);
    const [overview, setOverview] = useState<PortfolioOverview | null>(null);
    const [paymentMethod, setPaymentMethod] = useState<"crypto" | "etransfer">("crypto");
    const [wallets, setWallets] = useState<Wallet[]>([]);
    const [selectedAsset, setSelectedAsset] = useState<string>("");
    const [selectedNetwork, setSelectedNetwork] = useState<string>("");
    const [fundingSettings, setFundingSettings] = useState<FundingSettings | null>(null);
    const [txHash, setTxHash] = useState("");
    const [note, setNote] = useState("");
    const [isEtransferSuccessOpen, setIsEtransferSuccessOpen] = useState(false);

    const refresh = async () => {
        const [reqRes, overviewRes] = await Promise.all([
            fetch("/api/fund-requests", { cache: "no-store" }),
            fetch("/api/dashboard/overview", { cache: "no-store" }),
        ]);

        if (reqRes.ok) {
            const data = await reqRes.json();
            setRequests(Array.isArray(data) ? data : []);
        }
        if (overviewRes.ok) {
            const data = await overviewRes.json();
            if (data && typeof data.totalValue === "number" && typeof data.investedCapital === "number") {
                setOverview({ totalValue: data.totalValue, investedCapital: data.investedCapital });
            }
        }
    };

    useEffect(() => {
        refresh();
        const loadFunding = async () => {
            const [walletRes, settingsRes] = await Promise.all([
                fetch("/api/wallets/active", { cache: "no-store" }),
                fetch("/api/funding/settings", { cache: "no-store" }),
            ]);
            if (walletRes.ok) {
                const data = await walletRes.json();
                const list = Array.isArray(data) ? data : [];
                setWallets(list);
                if (list.length > 0) {
                    setSelectedAsset(list[0].asset || "");
                    setSelectedNetwork(list[0].network || "");
                }
            }
            if (settingsRes.ok) {
                const data = await settingsRes.json();
                setFundingSettings(data);
            }
        };
        loadFunding();
    }, []);

    const formatCurrency = (val: number) =>
        new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(val);

    const handleCopy = async (text: string) => {
        try {
            await navigator.clipboard.writeText(text);
        } catch {
            // ignore
        }
    };

    const availableAssets = Array.from(new Set(wallets.map((w) => w.asset)));
    const availableNetworks = wallets.filter((w) => w.asset === selectedAsset);
    const currentNetwork =
        selectedNetwork && availableNetworks.find((n) => n.network === selectedNetwork)
            ? selectedNetwork
            : availableNetworks[0]?.network || "";
    const activeWallet = availableNetworks.find((w) => w.network === currentNetwork);

    const submitFundRequest = async (requestAction: "withdraw" | "reinvest", amountUsd: number) => {
        setIsSubmitting(true);
        try {
            const res = await fetch("/api/fund-requests", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: requestAction, amountUsd }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(data.message || "Failed to submit request");
            }
            setAmount("");
            setReferenceId(null);
            setMessage({ type: "success", text: "Request submitted for review." });
            await refresh();
        } catch (err: unknown) {
            setMessage({ type: "error", text: err instanceof Error ? err.message : "Failed to submit request" });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage(null);
        setReferenceId(null);

        const amountUsd = Number(amount);
        if (!Number.isFinite(amountUsd) || amountUsd <= 0) {
            setMessage({ type: "error", text: "Enter a valid amount" });
            return;
        }

        if (action === "add") {
            openDepositModal();
            return;
        }

        await submitFundRequest(action, amountUsd);
    };

    const openDepositModal = () => {
        setMessage(null);
        setReferenceId(null);
        setAddFlowStep(1);
        setIsDepositModalOpen(true);
    };

    const closeDepositModal = () => {
        setIsDepositModalOpen(false);
    };

    const handleContinueFromAmount = () => {
        const amountUsd = Number(amount);
        if (!Number.isFinite(amountUsd) || amountUsd <= 0) {
            setMessage({ type: "error", text: "Enter a valid amount" });
            return;
        }
        setMessage(null);
        setReferenceId(null);
        setAddFlowStep(2);
    };

    const handleContinueToDetails = () => {
        setMessage(null);
        setReferenceId(null);
        setAddFlowStep(3);
    };

    const handleSubmitCryptoDeposit = async () => {
        const amountUsd = Number(amount);
        if (!Number.isFinite(amountUsd) || amountUsd <= 0) {
            setMessage({ type: "error", text: "Enter a valid amount" });
            return;
        }
        if (!txHash.trim()) {
            setMessage({ type: "error", text: "Enter a valid transaction hash" });
            return;
        }
        if (!selectedAsset || !currentNetwork) {
            setMessage({ type: "error", text: "Select asset and network" });
            return;
        }

        setIsSubmitting(true);
        setMessage(null);
        setReferenceId(null);
        try {
            const res = await fetch("/api/deposit/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    asset: selectedAsset,
                    network: currentNetwork,
                    txHash: txHash.trim(),
                    amountUsd,
                }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.message || "Deposit submission failed");
            setTxHash("");
            setMessage({ type: "success", text: data.message || "Deposit submitted for admin review." });
        } catch (err: unknown) {
            setMessage({ type: "error", text: err instanceof Error ? err.message : "Deposit submission failed" });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSubmitEtransferDeposit = async () => {
        const amountUsd = Number(amount);
        if (!Number.isFinite(amountUsd) || amountUsd <= 0) {
            setMessage({ type: "error", text: "Enter a valid amount" });
            return;
        }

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
            if (!res.ok) throw new Error(data.message || "E-transfer request failed");
            setReferenceId(String(data.referenceId || ""));
            setMessage({ type: "success", text: data.message || "E-transfer request submitted for admin review." });
            setIsEtransferSuccessOpen(true);
        } catch (err: unknown) {
            setMessage({ type: "error", text: err instanceof Error ? err.message : "E-transfer request failed" });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="p-4 sm:p-6 lg:p-10 max-w-7xl mx-auto space-y-8 animate-fade-in relative min-h-full">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 border-b border-white/10 pb-6">
                <div>
                    <h1 className="text-3xl font-serif text-white tracking-wide mb-2">Fund Account</h1>
                    <p className="text-neutral-400 text-sm tracking-widest uppercase">Add funds or request withdrawals</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Form Area */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-qt-dark border border-white/5 rounded-sm p-8 shadow-soft">
                        <div className="flex gap-4 border-b border-white/5 pb-6 mb-6">
                            <button
                                onClick={() => {
                                    setAction("add");
                                    setAddFlowStep(1);
                                    setMessage(null);
                                    setReferenceId(null);
                                }}
                                className={`text-xs font-bold uppercase tracking-widest pb-2 border-b-2 transition-colors ${action === "add" ? "border-qt-gold text-qt-gold" : "border-transparent text-neutral-500 hover:text-white"}`}
                            >
                                Invest
                            </button>
                            <button
                                onClick={() => {
                                    setAction("withdraw");
                                    setAddFlowStep(1);
                                    setMessage(null);
                                    setReferenceId(null);
                                }}
                                className={`text-xs font-bold uppercase tracking-widest pb-2 border-b-2 transition-colors ${action === "withdraw" ? "border-qt-gold text-qt-gold" : "border-transparent text-neutral-500 hover:text-white"}`}
                            >
                                Withdraw
                            </button>
                            <button
                                onClick={() => {
                                    setAction("reinvest");
                                    setAddFlowStep(1);
                                    setMessage(null);
                                    setReferenceId(null);
                                }}
                                className={`text-xs font-bold uppercase tracking-widest pb-2 border-b-2 transition-colors ${action === "reinvest" ? "border-qt-gold text-qt-gold" : "border-transparent text-neutral-500 hover:text-white"}`}
                            >
                                Reinvest
                            </button>
                        </div>

                        {action === "add" ? (
                            <div className="space-y-6 animate-fade-in">

                                <button
                                    type="button"
                                    onClick={openDepositModal}
                                    className="w-full bg-qt-gold hover:bg-qt-goldBright text-black font-bold text-sm tracking-widest uppercase py-4 rounded-sm transition-colors"
                                >
                                    Click to Make Deposit
                                </button>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-6 animate-fade-in">
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-2">Amount (USD)</label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white font-serif text-xl">$</span>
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
                                </div>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full bg-qt-gold hover:bg-qt-goldBright text-black font-bold text-sm tracking-widest uppercase py-4 rounded-sm transition-colors disabled:opacity-50"
                                >
                                    Submit Request
                                </button>
                            </form>
                        )}

                        {message && (
                            <div className={`mt-6 p-4 rounded-sm border text-sm ${message.type === "success" ? "bg-green-500/10 border-green-500/30 text-green-400" : "bg-red-500/10 border-red-500/30 text-red-400"}`}>
                                {message.text}
                                {referenceId ? (
                                    <div className="mt-1 text-xs text-neutral-300">
                                        Reference: <span className="font-mono text-qt-gold">{referenceId}</span>
                                    </div>
                                ) : null}
                            </div>
                        )}
                    </div>


                    <div className="bg-qt-dark border border-white/5 rounded-sm p-8 shadow-soft">
                        <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
                            <h3 className="text-sm font-bold uppercase tracking-widest text-white">Request History</h3>
                            <button
                                onClick={refresh}
                                className="text-xs font-bold uppercase tracking-widest text-neutral-500 hover:text-white transition-colors"
                                type="button"
                            >
                                Refresh
                            </button>
                        </div>

                        {requests.length === 0 ? (
                            <div className="text-neutral-500 text-sm">No requests yet.</div>
                        ) : (
                            <div className="w-full overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="border-b border-white/10 text-[10px] uppercase tracking-widest text-neutral-500 font-bold">
                                            <th className="pb-3">Date</th>
                                            <th className="pb-3">Type</th>
                                            <th className="pb-3 text-right">Amount</th>
                                            <th className="pb-3">Status</th>
                                            <th className="pb-3 text-right">Ref</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-sm">
                                        {requests.map((r) => (
                                            <tr key={r.referenceId} className="border-b border-white/5">
                                                <td className="py-3 text-neutral-300 font-mono text-xs">
                                                    {new Date(r.createdAt).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" })}
                                                </td>
                                                <td className="py-3 text-white font-medium">{r.action}</td>
                                                <td className="py-3 text-right font-mono text-white">{formatCurrency(r.amountUsd)}</td>
                                                <td className="py-3 text-neutral-400">{r.status}</td>
                                                <td className="py-3 text-right text-neutral-500 font-mono text-[10px]">{r.referenceId}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>

                {/* Sidebar Info */}
                <div className="space-y-6">
                    <div className="bg-qt-dark border border-white/5 rounded-sm p-6 shadow-soft">
                        <h4 className="text-xs font-bold uppercase tracking-widest text-qt-gold mb-4 border-b border-white/10 pb-4">Liquidity Profile</h4>
                        <div className="space-y-4">
                            <div>
                                <p className="text-[10px] text-neutral-500 uppercase tracking-widest font-bold">Available Cash</p>
                                <p className="text-xl font-serif text-white">{overview ? formatCurrency(overview.totalValue) : "—"}</p>
                            </div>
                            <div>
                                <p className="text-[10px] text-neutral-500 uppercase tracking-widest font-bold">Next Distribution</p>
                                <p className="text-xl font-serif text-white">—</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-qt-dark border border-white/5 rounded-sm p-6 shadow-soft">
                        <h4 className="text-xs font-bold uppercase tracking-widest text-qt-gold mb-4 border-b border-white/10 pb-4">Capital Notice Guidelines</h4>
                        <p className="text-xs text-neutral-400 leading-relaxed mb-4">
                            Withdrawals requested from the Discretionary Mandate require a standard 5-business day settlement period.
                        </p>
                        <p className="text-xs text-neutral-400 leading-relaxed">
                            For withdrawals exceeding $500,000, please contact your relationship manager directly to optimize tax impact and execution strategy.
                        </p>
                    </div>
                </div>
            </div>

            {isDepositModalOpen ? (
                <div className="fixed inset-0 z-[90] bg-black/70 backdrop-blur-sm p-4 md:p-8">
                    <div className="max-w-4xl mx-auto h-full flex items-center justify-center">
                        <div className="w-full max-h-[92vh] overflow-auto bg-gradient-to-b from-qt-dark to-qt-matte border border-white/10 rounded-2xl shadow-glass p-6 md:p-8">
                            <div className="flex items-center justify-between mb-6 border-b border-white/10 pb-4">
                                <div>
                                    <h3 className="text-xl md:text-2xl font-serif text-white">Deposit Funds</h3>
                                    <p className="text-xs text-neutral-400 uppercase tracking-widest mt-1">
                                        Step {addFlowStep} of 3
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={closeDepositModal}
                                    className="h-9 w-9 rounded-full border border-white/15 text-neutral-300 hover:text-white hover:border-white/30 transition-colors flex items-center justify-center"
                                >
                                    <Icons.close className="w-4 h-4" />
                                </button>
                            </div>

                            <div className="mb-6 h-1.5 bg-white/10 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-qt-gold to-qt-goldBright transition-all duration-300"
                                    style={{ width: `${(addFlowStep / 3) * 100}%` }}
                                />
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
                                        <div className="mt-1 text-xs text-neutral-300">
                                            Reference: <span className="font-mono text-qt-gold">{referenceId}</span>
                                        </div>
                                    ) : null}
                                </div>
                            ) : null}

                            {addFlowStep === 1 ? (
                                <div className="space-y-6">
                                    <div>
                                        <label className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-2">
                                            Amount (USD)
                                        </label>
                                        <div className="relative">
                                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white font-serif text-xl">$</span>
                                            <input
                                                type="number"
                                                required
                                                className="w-full h-14 pl-10 pr-4 rounded-sm border border-white/10 bg-black/30 focus:border-qt-gold focus:ring-1 focus:ring-qt-gold outline-none text-white font-mono text-xl transition-colors"
                                                placeholder="0.00"
                                                value={amount}
                                                onChange={(e) => setAmount(e.target.value)}
                                                disabled={isSubmitting}
                                            />
                                        </div>
                                    </div>
                                    <div className="flex justify-end">
                                        <button
                                            type="button"
                                            onClick={handleContinueFromAmount}
                                            className="bg-qt-gold hover:bg-qt-goldBright text-black font-bold text-xs tracking-widest uppercase px-6 py-3 rounded-sm transition-colors"
                                        >
                                            Continue
                                        </button>
                                    </div>
                                </div>
                            ) : null}

                            {addFlowStep === 2 ? (
                                <div className="space-y-6">
                                    <div className="bg-black/20 border border-white/10 rounded-lg p-5">
                                        <div className="text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-2">Amount</div>
                                        <div className="text-white font-mono text-lg">{formatCurrency(Number(amount || 0))}</div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <button
                                            type="button"
                                            onClick={() => setPaymentMethod("crypto")}
                                            className={`text-left p-5 rounded-lg border transition-colors ${
                                                paymentMethod === "crypto"
                                                    ? "border-qt-gold/50 bg-qt-gold/10"
                                                    : "border-white/10 bg-white/5 hover:border-white/30"
                                            }`}
                                        >
                                            <div className="text-sm uppercase tracking-widest text-neutral-400 mb-2">Method</div>
                                            <div className="text-white font-semibold">Crypto</div>
                                            <div className="text-xs text-neutral-400 mt-1">Wallet transfer with on-chain verification</div>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setPaymentMethod("etransfer")}
                                            className={`text-left p-5 rounded-lg border transition-colors ${
                                                paymentMethod === "etransfer"
                                                    ? "border-qt-gold/50 bg-qt-gold/10"
                                                    : "border-white/10 bg-white/5 hover:border-white/30"
                                            }`}
                                        >
                                            <div className="text-sm uppercase tracking-widest text-neutral-400 mb-2">Method</div>
                                            <div className="text-white font-semibold">E-Transfer</div>
                                            <div className="text-xs text-neutral-400 mt-1">Manual transfer using email + security answer</div>
                                        </button>
                                    </div>

                                    <div className="flex items-center justify-between gap-3">
                                        <button
                                            type="button"
                                            onClick={() => setAddFlowStep(1)}
                                            className="text-xs font-bold uppercase tracking-widest text-neutral-500 hover:text-white transition-colors"
                                        >
                                            Back
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleContinueToDetails}
                                            className="bg-qt-gold hover:bg-qt-goldBright text-black font-bold text-xs tracking-widest uppercase px-6 py-3 rounded-sm transition-colors"
                                        >
                                            Continue
                                        </button>
                                    </div>
                                </div>
                            ) : null}

                            {addFlowStep === 3 ? (
                                <div className="space-y-6">
                                    {paymentMethod === "crypto" ? (
                                        wallets.length === 0 ? (
                                            <div className="text-neutral-500 text-sm">
                                                Crypto deposits are currently unavailable. No active wallets configured.
                                            </div>
                                        ) : (
                                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                                <div className="space-y-4">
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

                                                    <div>
                                                        <label className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-2">
                                                            Transaction Hash (TxID)
                                                        </label>
                                                        <input
                                                            value={txHash}
                                                            onChange={(e) => setTxHash(e.target.value)}
                                                            className="w-full bg-white/5 border border-white/10 rounded px-4 py-3 text-white outline-none focus:border-qt-gold font-mono text-sm"
                                                            placeholder="Paste tx hash after payment"
                                                            disabled={isSubmitting}
                                                        />
                                                    </div>
                                                </div>

                                                {activeWallet ? (
                                                    <div className="bg-black/20 border border-white/10 rounded-lg p-6">
                                                        <div className="text-center mb-6">
                                                            <div className="text-xs text-neutral-500 uppercase tracking-widest font-bold mb-2">
                                                                Deposit Address
                                                            </div>
                                                            <div className="text-sm text-neutral-300">
                                                                {activeWallet.asset} ({activeWallet.network})
                                                            </div>
                                                        </div>
                                                        <div className="flex justify-center mb-6">
                                                            <div className="bg-white p-4 rounded-xl">
                                                                <QRCodeSVG value={activeWallet.address} size={180} />
                                                            </div>
                                                        </div>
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
                                                ) : null}
                                            </div>
                                        )
                                    ) : (
                                        <div className="space-y-4">
                                            <div className="bg-black/20 border border-white/10 rounded-lg p-6">
                                                <div className="text-xs text-neutral-500 uppercase tracking-widest font-bold mb-2">Send E-Transfer To</div>
                                                <div className="flex items-center gap-2 bg-black/40 border border-white/5 p-3 rounded">
                                                    <span className="flex-1 text-white font-mono text-sm break-all select-all">
                                                        {fundingSettings?.eTransferEmail || "Not configured"}
                                                    </span>
                                                    {fundingSettings?.eTransferEmail ? (
                                                        <button
                                                            onClick={() => handleCopy(fundingSettings.eTransferEmail)}
                                                            className="p-2 text-neutral-400 hover:text-white hover:bg-white/10 rounded transition-colors"
                                                            type="button"
                                                        >
                                                            <Icons.copy className="w-4 h-4" />
                                                        </button>
                                                    ) : null}
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div className="bg-black/20 border border-white/10 rounded-lg p-6">
                                                    <div className="text-xs text-neutral-500 uppercase tracking-widest font-bold mb-2">Security Question</div>
                                                    <div className="text-white text-sm">{fundingSettings?.eTransferQuestion || "Not configured"}</div>
                                                </div>
                                                <div className="bg-black/20 border border-white/10 rounded-lg p-6">
                                                    <div className="text-xs text-neutral-500 uppercase tracking-widest font-bold mb-2">Security Answer</div>
                                                    <div className="flex items-center gap-2">
                                                        <div className="flex-1 text-white text-sm font-mono break-all select-all">
                                                            {fundingSettings?.eTransferAnswer || "Not configured"}
                                                        </div>
                                                        {fundingSettings?.eTransferAnswer ? (
                                                            <button
                                                                onClick={() => handleCopy(fundingSettings.eTransferAnswer)}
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
                                                    placeholder="Any additional info for admin"
                                                    disabled={isSubmitting}
                                                />
                                            </div>
                                        </div>
                                    )}

                                    <div className="flex items-center justify-between gap-3">
                                        <button
                                            type="button"
                                            onClick={() => setAddFlowStep(2)}
                                            className="text-xs font-bold uppercase tracking-widest text-neutral-500 hover:text-white transition-colors"
                                        >
                                            Back
                                        </button>
                                        {paymentMethod === "crypto" ? (
                                            <button
                                                type="button"
                                                onClick={handleSubmitCryptoDeposit}
                                                disabled={isSubmitting || !txHash.trim()}
                                                className="bg-qt-gold hover:bg-qt-goldBright text-black font-bold text-xs tracking-widest uppercase px-6 py-3 rounded-sm transition-colors disabled:opacity-50"
                                            >
                                                Submit Crypto Deposit
                                            </button>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={handleSubmitEtransferDeposit}
                                                disabled={isSubmitting || !fundingSettings?.eTransferEmail}
                                                className="bg-qt-gold hover:bg-qt-goldBright text-black font-bold text-xs tracking-widest uppercase px-6 py-3 rounded-sm transition-colors disabled:opacity-50"
                                            >
                                                {isSubmitting ? "Submitting..." : "I have sent an e-transfer"}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ) : null}
                        </div>
                    </div>
                </div>
            ) : null}

            {isEtransferSuccessOpen ? (
                <div className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm p-4 flex items-center justify-center">
                    <div className="w-full max-w-lg bg-gradient-to-b from-qt-dark to-qt-matte border border-white/10 rounded-2xl shadow-glass p-6">
                        <h3 className="text-xl font-serif text-white">Deposit Processing</h3>
                        <p className="text-sm text-neutral-300 mt-3">
                            Your deposit is being processed.
                        </p>
                        <p className="text-sm text-neutral-300 mt-2">
                            Please allow 30 minutes to 1 hour for the amount to reflect in your account balance.
                        </p>
                        <div className="mt-5 bg-black/30 border border-white/10 rounded-lg p-4">
                            <div className="text-[10px] uppercase tracking-widest text-neutral-500 font-bold">Reference Number</div>
                            <div className="font-mono text-qt-gold text-sm mt-1 break-all">{referenceId || "Pending"}</div>
                        </div>
                        <div className="mt-6 flex justify-end">
                            <button
                                type="button"
                                onClick={() => setIsEtransferSuccessOpen(false)}
                                className="bg-qt-gold hover:bg-qt-goldBright text-black font-bold text-xs tracking-widest uppercase px-5 py-3 rounded-sm transition-colors"
                            >
                                Done
                            </button>
                        </div>
                    </div>
                </div>
            ) : null}
        </div>
    );
}
