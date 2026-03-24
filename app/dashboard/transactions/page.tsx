"use client";

import { useState, useEffect } from "react";
import { Icons } from "@/components/ui/icons";

interface TransactionData {
    id?: string;
    refId: string;
    date: string;
    type: string;
    asset: string;
    amount: number;
    status: string;
    isPositive: boolean;
}

export default function TransactionsPage() {
    const [transactions, setTransactions] = useState<TransactionData[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchTransactions = async () => {
            try {
                const res = await fetch("/api/dashboard/transactions");
                if (res.ok) {
                    const data = await res.json();
                    setTransactions(data);
                } else {
                    const errData = await res.json();
                    setError(errData.message || "Failed to fetch transactions");
                }
            } catch (err) {
                setError("An error occurred while fetching transaction history");
            } finally {
                setIsLoading(false);
            }
        };

        fetchTransactions();
    }, []);

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', signDisplay: 'never' }).format(Math.abs(val));
    };

    if (isLoading) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
                <div className="w-10 h-10 border-2 border-qt-gold/20 border-t-qt-gold rounded-full animate-spin"></div>
                <p className="text-neutral-500 text-xs font-bold uppercase tracking-widest">Retrieving Records...</p>
            </div>
        );
    }

    return (
        <div className="p-6 lg:p-10 max-w-7xl mx-auto space-y-8 animate-fade-in relative min-h-full">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-white/10 pb-6 gap-4">
                <div>
                    <h1 className="text-3xl font-serif text-white tracking-wide mb-2">Transaction Ledger</h1>
                    <p className="text-neutral-400 text-sm tracking-widest uppercase">Capital flows & settlements</p>
                </div>
                <div className="flex items-center gap-4">
                    <select className="bg-qt-dark border border-white/10 text-white text-xs font-bold uppercase tracking-widest p-2 rounded-sm outline-none focus:border-qt-gold transition-colors">
                        <option>Last 6 Months</option>
                        <option>2025 YTD</option>
                        <option>2024</option>
                        <option>All History</option>
                    </select>
                    <button className="flex items-center gap-2 border border-white/10 hover:border-qt-gold px-4 py-2 rounded-sm text-xs font-bold uppercase tracking-widest text-qt-gold transition-colors bg-white/5">
                        <Icons.fileText className="w-4 h-4" /> Export CSV
                    </button>
                </div>
            </div>

            {error ? (
                <div className="bg-red-900/10 text-red-400 p-6 rounded-sm border border-red-900/30 text-center">
                    <Icons.info className="w-6 h-6 mx-auto mb-2" />
                    <p className="text-sm font-medium">{error}</p>
                </div>
            ) : (
                <>
                    {/* Ledger Table */}
                    <div className="w-full overflow-x-auto bg-qt-dark border border-white/5 rounded-sm shadow-soft">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-white/10 text-[10px] uppercase tracking-widest text-neutral-500 font-bold bg-qt-matte/50">
                                    <th className="p-5 font-semibold">Date</th>
                                    <th className="p-5 font-semibold">Transaction Type</th>
                                    <th className="p-5 font-semibold w-1/3">Asset / Account</th>
                                    <th className="p-5 font-semibold text-right">Amount</th>
                                    <th className="p-5 font-semibold">Status</th>
                                    <th className="p-5 font-semibold text-right">Ref ID</th>
                                </tr>
                            </thead>
                            <tbody className="text-sm">
                                {transactions.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="p-20 text-center text-neutral-500 uppercase tracking-widest text-xs font-bold">
                                            No transaction records found
                                        </td>
                                    </tr>
                                ) : (
                                    transactions.map((txn, index) => (
                                        <tr key={txn.refId} className={`border-b border-white/5 hover:bg-white-[0.02] transition-colors ${index % 2 === 0 ? 'bg-transparent' : 'bg-qt-matte/30'}`}>
                                            <td className="p-5 text-neutral-300 font-mono text-xs">
                                                {new Date(txn.date).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}
                                            </td>
                                            <td className="p-5 text-white font-medium">{txn.type}</td>
                                            <td className="p-5 text-neutral-400">{txn.asset}</td>
                                            <td className={`p-5 text-right font-mono font-medium ${txn.isPositive ? 'text-green-400' : 'text-white'}`}>
                                                {txn.isPositive ? '+' : '-'}{formatCurrency(txn.amount)}
                                            </td>
                                            <td className="p-5">
                                                <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-widest font-bold text-neutral-400 bg-white/5 px-2 py-1 rounded-sm border border-white/5">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div> {txn.status}
                                                </span>
                                            </td>
                                            <td className="p-5 text-right text-neutral-500 font-mono text-[10px]">{txn.refId}</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination Mock */}
                    <div className="flex items-center justify-between text-xs font-bold uppercase tracking-widest text-neutral-500 pt-4 cursor-pointer">
                        <button className="hover:text-white transition-colors flex items-center gap-1">
                            <Icons.chevronDown className="w-4 h-4 rotate-90" /> Previous
                        </button>
                        <div className="flex gap-4">
                            <span className="text-qt-gold">1</span>
                            <span className="hover:text-white transition-colors">2</span>
                            <span className="hover:text-white transition-colors">3</span>
                            <span>...</span>
                        </div>
                        <button className="hover:text-white transition-colors flex items-center gap-1">
                            Next <Icons.chevronDown className="w-4 h-4 -rotate-90" />
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}
