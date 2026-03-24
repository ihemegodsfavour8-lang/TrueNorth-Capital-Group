import dbConnect from "@/lib/mongodb";
import CompanyWallet from "@/models/CompanyWallet";
import FundingSettings from "@/models/FundingSettings";
import { DepositWizard } from "./DepositWizard";

export default async function DepositPage() {
    await dbConnect();
    
    // Fetch all active company wallets
    const activeWallets = (await CompanyWallet.find({ isActive: true }).lean()) as unknown as Array<{
        _id: unknown;
        asset: string;
        network: string;
        address: string;
    }>;

    const funding = (await FundingSettings.findOne({ key: "default" }).lean()) as unknown as
        | { eTransferEmail?: string; eTransferQuestion?: string; eTransferAnswer?: string }
        | null;
    
    // Ensure data is serializable for client component
    const serializedWallets = activeWallets.map((w) => ({
        _id: String(w._id),
        asset: w.asset,
        network: w.network,
        address: w.address,
    }));

    return (
        <div className="flex-1 p-6 lg:p-8 animate-in fade-in duration-500">
            <div className="flex justify-between items-end mb-8">
                <div>
                    <h1 className="text-3xl font-serif text-white tracking-widest uppercase mb-2">Make a Deposit</h1>
                    <p className="text-neutral-400">Choose an amount, select a payment method, then follow the steps.</p>
                </div>
            </div>

            <div className="max-w-3xl">
                <DepositWizard
                    wallets={serializedWallets}
                    funding={
                        funding
                            ? {
                                  eTransferEmail: String(funding.eTransferEmail || ""),
                                  eTransferQuestion: String(funding.eTransferQuestion || ""),
                                  eTransferAnswer: String(funding.eTransferAnswer || ""),
                              }
                            : null
                    }
                />
            </div>
        </div>
    );
}
