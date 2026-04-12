"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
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
    const router = useRouter();

    const [action, setAction] = useState<"add" | "reinvest">("add");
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
    const [isCryptoSuccessOpen, setIsCryptoSuccessOpen] = useState(false);
    const [deposits, setDeposits] = useState<any[]>([]);

    const refresh = async () => {
        const [depositRes, overviewRes] = await Promise.all([
            fetch("/api/deposit/history", { cache: "no-store" }),
            fetch("/api/dashboard/overview", { cache: "no-store" }),
        ]);

        if (depositRes.ok) {
            const data = await depositRes.json();
            setDeposits(Array.isArray(data) ? data : []);
        }

        if (overviewRes.ok) {
            const data = await overviewRes.json();
            if (data && typeof data.totalValue === "number" && typeof data.investedCapital === "number") {
                setOverview({ totalValue: data.totalValue, investedCapital: data.investedCapital });
            }
        }
    };

    useEffect(() => {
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

    useEffect(() => {
        refresh();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const formatCurrency = (val: number) =>
        new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(val);

    const handleCopy = async (text: string) => {
        try {
            await navigator.clipboard.writeText(text);
        } catch (error) {
            void error;
        }
    };

    const formatTableDate = (value: string | Date | undefined | null) => {
        if (!value) return "—";

        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return "—";

        return date.toLocaleDateString("en-US", {
            month: "short",
            day: "2-digit",
            year: "numeric",
        });
    };

    const formatStatus = (status: string) => {
        return status.replace(/_/g, " ");
    };

    const getStatusClass = (status: string) => {
        if (status === "approved" || status === "verified") {
            return "text-green-400 bg-green-500/10 border-green-500/20";
        }

        if (status === "rejected" || status === "failed") {
            return "text-red-400 bg-red-500/10 border-red-500/20";
        }

        return "text-yellow-300 bg-yellow-500/10 border-yellow-500/20";
    };

    const goToDashboard = () => {
        setIsEtransferSuccessOpen(false);
        setIsCryptoSuccessOpen(false);
        setIsDepositModalOpen(false);
        router.push("/dashboard");
    };

    const availableAssets = Array.from(new Set(wallets.map((w) => w.asset)));
    const availableNetworks = wallets.filter((w) => w.asset === selectedAsset);
    const currentNetwork =
        selectedNetwork && availableNetworks.find((n) => n.network === selectedNetwork)
            ? selectedNetwork
            : availableNetworks[0]?.network || "";
    const activeWallet = availableNetworks.find((w) => w.network === currentNetwork);
    const depositHistory = [...deposits]
        .map((d) => ({
            id: String(d._id || ""),
            createdAt: d.createdAt || d.timestamp || null,
            type:
                d.paymentMethod === "crypto"
                    ? `${String(d.asset || "Crypto")} Deposit`
                    : "E-Transfer Deposit",
            amountUsd: Number(d.amount || 0),
            status: String(d.status || "pending"),
            referenceId: String(d.referenceId || ""),
        }))
        .sort((a, b) => {
            const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
            const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
            return bTime - aTime;
        });

    const submitFundRequest = async (requestAction: "reinvest", amountUsd: number) => {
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
            setMessage({
                type: "error",
                text: err instanceof Error ? err.message : "Failed to submit request",
            });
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
            if (!res.ok) {
                throw new Error(data.message || "Deposit submission failed");
            }

            const returnedReferenceId =
                data?.referenceId ||
                data?.deposit?.referenceId ||
                data?.request?.referenceId ||
                null;

            setReferenceId(returnedReferenceId ? String(returnedReferenceId) : null);
            setTxHash("");
            setMessage({
                type: "success",
                text: data.message || "Deposit submitted for admin review.",
            });

            await refresh();
            setIsCryptoSuccessOpen(true);
        } catch (err: unknown) {
            setMessage({
                type: "error",
                text: err instanceof Error ? err.message : "Deposit submission failed",
            });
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
            if (!res.ok) {
                throw new Error(data.message || "E-transfer request failed");
            }

            setReferenceId(String(data.referenceId || ""));
            setMessage({
                type: "success",
                text: data.message || "E-transfer request submitted for admin review.",
            });

            setIsEtransferSuccessOpen(true);
            await refresh();
        } catch (err: unknown) {
            setMessage({
                type: "error",
                text: err instanceof Error ? err.message : "E-transfer request failed",
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="p-4 sm:p-6 lg:p-10 max-w-7xl mx-auto space-y-8 animate-fade-in relative min-h-full">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 border-b border-white/10 pb-6">
                <div>
                    <h1 className="text-3xl font-serif text-white tracking-wide mb-2">Fund Account</h1>
                    <p className="text-neutral-400 text-sm tracking-widest uppercase">
                        Add funds
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-qt-dark border border-white/5 rounded-sm p-5 shadow-soft sm:p-8">
                        <div className="flex gap-4 border-b border-white/5 pb-6 mb-6">
                            <button
                                onClick={() => {
                                    setAction("add");
                                    setAddFlowStep(1);
                                    setMessage(null);
                                    setReferenceId(null);
                                }}
                                className={`text-xs font-bold uppercase tracking-widest pb-2 border-b-2 transition-colors ${action === "add"
                                        ? "border-qt-gold text-qt-gold"
                                        : "border-transparent text-neutral-500 hover:text-qt-gold"
                                    }`}
                            >
                                Invest
                            </button>
                        </div>

                        {action === "add" ? (
                            <div className="space-y-6 animate-fade-in">
                                <button
                                    type="button"
                                    onClick={openDepositModal}
                                    className="btn-primary w-full"
                                >
                                    Click to Make Deposit
                                </button>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-6 animate-fade-in">
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-2">
                                        Amount (USD)
                                    </label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white font-serif text-xl">
                                            $
                                        </span>
                                        <input
                                            type="number"
                                            required
                                            className="w-full h-14 pl-10 pr-4 rounded-sm border border-white/10 bg-qt-matte focus:border-qt-gold focus:ring-1 focus:ring-qt-gold outline-none text-white font-mono text-xl transition-colors"
                                            placeholder="Amount"
                                            value={amount}
                                            onChange={(e) => setAmount(e.target.value)}
                                            disabled={isSubmitting}
                                        />
                                    </div>
                                </div>

                                <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
                                    Submit Request
                                </button>
                            </form>
                        )}

                        {message && (
                            <div
                                className={`mt-6 p-4 rounded-sm border text-sm ${message.type === "success"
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
                        )}
                    </div>

                    <div className="bg-qt-dark border border-white/5 rounded-sm p-5 shadow-soft sm:p-8">
                        <div className="flex flex-col gap-3 border-b border-white/10 pb-4 mb-6 sm:flex-row sm:items-center sm:justify-between">
                            <h3 className="text-sm font-bold uppercase tracking-widest text-white">
                                Deposit History
                            </h3>
                            <button
                                onClick={refresh}
                                className="text-xs font-bold uppercase tracking-widest text-neutral-500 hover:text-white transition-colors"
                                type="button"
                            >
                                Refresh
                            </button>
                        </div>

                        {depositHistory.length === 0 ? (
                            <div className="text-neutral-500 text-sm">No deposits yet.</div>
                        ) : (
                            <div className="w-full overflow-x-auto">
                                <table className="w-full min-w-[760px] border-separate border-spacing-y-2">
                                    <thead>
                                        <tr className="text-[10px] uppercase tracking-widest text-neutral-500 font-bold">
                                            <th className="text-left px-4 pb-2">Date</th>
                                            <th className="text-left px-4 pb-2">Type</th>
                                            <th className="text-right px-4 pb-2">Amount</th>
                                            <th className="text-left px-4 pb-2">Status</th>
                                            <th className="text-right px-4 pb-2">Reference</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {depositHistory.map((r) => (
                                            <tr key={r.id} className="bg-white/[0.03]">
                                                <td className="px-4 py-4 text-neutral-300 font-mono text-xs rounded-l-md whitespace-nowrap">
                                                    {formatTableDate(r.createdAt)}
                                                </td>

                                                <td className="px-4 py-4 text-white font-medium whitespace-nowrap">
                                                    {r.type}
                                                </td>

                                                <td className="px-4 py-4 text-right font-mono text-white whitespace-nowrap">
                                                    {formatCurrency(r.amountUsd)}
                                                </td>

                                                <td className="px-4 py-4 whitespace-nowrap">
                                                    <span
                                                        className={`inline-flex items-center rounded-sm border px-2 py-1 text-[10px] font-bold uppercase tracking-widest ${getStatusClass(
                                                            r.status
                                                        )}`}
                                                    >
                                                        {formatStatus(r.status)}
                                                    </span>
                                                </td>

                                                <td className="px-4 py-4 text-right text-neutral-400 font-mono text-[10px] rounded-r-md break-all max-w-[260px]">
                                                    {r.referenceId || "—"}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="bg-qt-dark border border-white/5 rounded-sm p-6 shadow-soft">
                        <h4 className="text-xs font-bold uppercase tracking-widest text-qt-gold mb-4 border-b border-white/10 pb-4">
                            Liquidity Profile
                        </h4>
                        <div className="space-y-4">
                            <div>
                                <p className="text-[10px] text-neutral-500 uppercase tracking-widest font-bold">
                                    Available Cash
                                </p>
                                <p className="text-xl font-serif text-white">
                                    {overview ? formatCurrency(overview.investedCapital) : "—"}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-qt-dark border border-white/5 rounded-sm p-6 shadow-soft">
                        <h4 className="text-xs font-bold uppercase tracking-widest text-qt-gold mb-4 border-b border-white/10 pb-4">
                            Notice 
                        </h4>
                        <p className="text-xs text-neutral-400 leading-relaxed mb-4">
                            Funding requests are reviewed by the operations team before updates appear on
                            your account.
                        </p>
                        <p className="text-xs text-neutral-400 leading-relaxed">
                            For withdrawal requests, use the dedicated Withdrawal page in the dashboard
                            navigation.
                        </p>
                    </div>
                </div>
            </div>

            {isDepositModalOpen ? (
                <div className="fixed inset-0 z-[90] bg-black/70 backdrop-blur-sm p-4 md:p-8">
                    <div className="max-w-4xl mx-auto h-full flex items-start justify-center pt-6 sm:pt-10 md:pt-14">
                        <div className="w-full max-h-[92vh] overflow-auto bg-gradient-to-b from-qt-dark to-qt-matte border border-white/10 rounded-2xl shadow-glass p-5 sm:p-6 md:p-8">
                            <div className="flex items-center justify-between mb-6 border-b border-white/10 pb-4">
                                <div>
                                    <h3 className="text-xl md:text-2xl font-serif text-white">
                                        Deposit Funds
                                    </h3>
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
                                    className={`mb-6 p-4 rounded-sm border text-sm ${message.type === "success"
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
                                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white font-serif text-xl">
                                                $
                                            </span>
                                            <input
                                                type="number"
                                                required
                                                className="w-full h-14 pl-10 pr-4 rounded-sm border border-white/10 bg-black/30 focus:border-qt-gold focus:ring-1 focus:ring-qt-gold outline-none text-white font-mono text-xl transition-colors"
                                                placeholder="Amount"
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
                                            className="btn-primary w-full sm:w-auto"
                                        >
                                            Continue
                                        </button>
                                    </div>
                                </div>
                            ) : null}

                            {addFlowStep === 2 ? (
                                <div className="space-y-6">
                                    <div className="bg-black/20 border border-white/10 rounded-lg p-5">
                                        <div className="text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-2">
                                            Amount
                                        </div>
                                        <div className="text-white font-mono text-lg">
                                            {formatCurrency(Number(amount || 0))}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <button
                                            type="button"
                                            onClick={() => setPaymentMethod("crypto")}
                                            className={`text-left p-5 rounded-lg border transition-colors ${paymentMethod === "crypto"
                                                    ? "border-qt-gold/50 bg-qt-gold/10"
                                                    : "border-white/10 bg-white/5 hover:border-white/30"
                                                }`}
                                        >
                                            <div className="text-sm uppercase tracking-widest text-neutral-400 mb-2">
                                                Method
                                            </div>
                                            <div className="text-white font-semibold">Crypto</div>
                                            <div className="text-xs text-neutral-400 mt-1">
                                                Wallet transfer with on-chain verification
                                            </div>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => setPaymentMethod("etransfer")}
                                            className={`text-left p-5 rounded-lg border transition-colors ${paymentMethod === "etransfer"
                                                    ? "border-qt-gold/50 bg-qt-gold/10"
                                                    : "border-white/10 bg-white/5 hover:border-white/30"
                                                }`}
                                        >
                                            <div className="text-sm uppercase tracking-widest text-neutral-400 mb-2">
                                                Method
                                            </div>
                                            <div className="text-white font-semibold">E-Transfer</div>
                                            <div className="text-xs text-neutral-400 mt-1">
                                                Manual transfer using email + security answer
                                            </div>
                                        </button>
                                    </div>

                                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                                        <button
                                            type="button"
                                            onClick={() => setAddFlowStep(1)}
                                            className="btn-secondary w-full sm:w-auto"
                                        >
                                            Back
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleContinueToDetails}
                                            className="btn-primary w-full sm:w-auto"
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
                                                Crypto deposits are currently unavailable. No active wallets
                                                configured.
                                            </div>
                                        ) : (
                                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                                <div className="space-y-4">
                                                    <div>
                                                        <label className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-2">
                                                            Cryptocurrency
                                                        </label>
                                                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                                                            {availableAssets.map((asset) => (
                                                                <button
                                                                    key={asset}
                                                                    type="button"
                                                                    onClick={() => {
                                                                        setSelectedAsset(asset);
                                                                        const firstNetwork =
                                                                            wallets.find((w) => w.asset === asset)
                                                                                ?.network || "";
                                                                        setSelectedNetwork(firstNetwork);
                                                                    }}
                                                                    className={`py-3 rounded border font-semibold tracking-wider transition-colors text-sm sm:text-base ${selectedAsset === asset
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
                                                                    className={`py-2 rounded border text-xs transition-colors ${currentNetwork === w.network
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
                                                                <QRCodeSVG
                                                                    value={activeWallet.address}
                                                                    size={180}
                                                                    className="h-auto w-full max-w-[180px]"
                                                                />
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
                                                <div className="text-xs text-neutral-500 uppercase tracking-widest font-bold mb-2">
                                                    Send E-Transfer To
                                                </div>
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
                                                    <div className="text-xs text-neutral-500 uppercase tracking-widest font-bold mb-2">
                                                        Security Question
                                                    </div>
                                                    <div className="text-white text-sm">
                                                        {fundingSettings?.eTransferQuestion || "Not configured"}
                                                    </div>
                                                </div>

                                                <div className="bg-black/20 border border-white/10 rounded-lg p-6">
                                                    <div className="text-xs text-neutral-500 uppercase tracking-widest font-bold mb-2">
                                                        Security Answer
                                                    </div>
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

                                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                                        <button
                                            type="button"
                                            onClick={() => setAddFlowStep(2)}
                                            className="btn-secondary w-full sm:w-auto"
                                        >
                                            Back
                                        </button>

                                        {paymentMethod === "crypto" ? (
                                            <button
                                                type="button"
                                                onClick={handleSubmitCryptoDeposit}
                                                disabled={isSubmitting || !txHash.trim()}
                                                className="btn-primary w-full sm:w-auto"
                                            >
                                                {isSubmitting ? "Submitting..." : "Submit Crypto Deposit"}
                                            </button>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={handleSubmitEtransferDeposit}
                                                disabled={isSubmitting || !fundingSettings?.eTransferEmail}
                                                className="btn-primary w-full sm:w-auto"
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

            {isCryptoSuccessOpen ? (
                <div className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm p-4 flex items-start justify-center pt-6 sm:pt-10 md:pt-14">
                    <form
                        className="w-full max-w-lg bg-gradient-to-b from-qt-dark to-qt-matte border border-white/10 rounded-2xl shadow-glass p-6"
                        onSubmit={(e) => {
                            e.preventDefault();
                            goToDashboard();
                        }}
                    >
                        <h3 className="text-xl font-serif text-white">Deposit Processing</h3>
                        <p className="text-sm text-neutral-300 mt-3">
                            Your deposit is being processed.
                        </p>
                        <p className="text-sm text-neutral-300 mt-2">
                            Before contacting support, please allow 30 minutes to 1 hour for your
                            account to be credited.
                        </p>

                        <div className="mt-5 bg-black/30 border border-white/10 rounded-lg p-4">
                            <div className="text-[10px] uppercase tracking-widest text-neutral-500 font-bold">
                                Reference Number
                            </div>
                            <div className="font-mono text-qt-gold text-sm mt-1 break-all">
                                {referenceId || "Pending"}
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end">
                            <button type="submit" className="btn-primary">
                                Done
                            </button>
                        </div>
                    </form>
                </div>
            ) : null}

            {isEtransferSuccessOpen ? (
                <div className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm p-4 flex items-start justify-center pt-6 sm:pt-10 md:pt-14">
                    <form
                        className="w-full max-w-lg bg-gradient-to-b from-qt-dark to-qt-matte border border-white/10 rounded-2xl shadow-glass p-6"
                        onSubmit={(e) => {
                            e.preventDefault();
                            goToDashboard();
                        }}
                    >
                        <h3 className="text-xl font-serif text-white">Deposit Processing</h3>
                        <p className="text-sm text-neutral-300 mt-3">
                            Your deposit is being processed.
                        </p>
                        <p className="text-sm text-neutral-300 mt-2">
                            Before contacting support, please allow 30 minutes to 1 hour for your
                            account to be credited.
                        </p>

                        <div className="mt-5 bg-black/30 border border-white/10 rounded-lg p-4">
                            <div className="text-[10px] uppercase tracking-widest text-neutral-500 font-bold">
                                Reference Number
                            </div>
                            <div className="font-mono text-qt-gold text-sm mt-1 break-all">
                                {referenceId || "Pending"}
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end">
                            <button type="submit" className="btn-primary">
                                Done
                            </button>
                        </div>
                    </form>
                </div>
            ) : null}
        </div>
    );
}