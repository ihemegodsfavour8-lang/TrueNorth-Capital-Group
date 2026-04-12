import { NextResponse, NextRequest } from "next/server";
import { decode } from "next-auth/jwt";
import { cookies } from "next/headers";
import dbConnect from "@/lib/mongodb";
import Deposit from "@/models/Deposit";
import CompanyWallet from "@/models/CompanyWallet";
import User from "@/models/User";
import { notifyEvent } from "@/lib/notifications/service";

type VerifiedDeposit = {
    amountAsset: number;
    assetPriceUsd: number;
    amountUsd: number;
    confirmations: number;
};

function generateReferenceId(prefix = "DEP") {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    const random = Math.floor(100000 + Math.random() * 900000);
    return `${prefix}-${yyyy}${mm}${dd}-${random}`;
}

function normalizeEvmAddress(input: string) {
    const trimmed = input.trim();
    const withPrefix = trimmed.startsWith("0x") ? trimmed : `0x${trimmed}`;
    return withPrefix.toLowerCase();
}

function hexToBigInt(hex: string) {
    const normalized = hex.startsWith("0x") ? hex : `0x${hex}`;
    return BigInt(normalized);
}

async function fetchJson(url: string, init?: RequestInit) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12_000);
    try {
        const res = await fetch(url, { ...init, signal: controller.signal });
        if (!res.ok) {
            const text = await res.text().catch(() => "");
            throw new Error(`HTTP ${res.status}: ${text}`);
        }
        return res.json();
    } finally {
        clearTimeout(timeout);
    }
}

async function getAssetPriceUsd(asset: "BTC" | "ETH" | "USDT"): Promise<number> {
    const id = asset === "BTC" ? "bitcoin" : asset === "ETH" ? "ethereum" : "tether";
    const data = await fetchJson(`https://api.coingecko.com/api/v3/simple/price?ids=${id}&vs_currencies=usd`);
    const price = data?.[id]?.usd;
    if (typeof price !== "number" || !Number.isFinite(price) || price <= 0) {
        throw new Error("Failed to fetch USD price");
    }
    return price;
}

async function verifyBtcDeposit(params: {
    txHash: string;
    destinationAddress: string;
}): Promise<Pick<VerifiedDeposit, "amountAsset" | "confirmations">> {
    const tx = await fetchJson(`https://api.blockcypher.com/v1/btc/main/txs/${params.txHash}`);
    const confirmations = Number(tx?.confirmations ?? 0);
    const destination = params.destinationAddress.trim();

    const outputs = Array.isArray(tx?.outputs) ? tx.outputs : [];
    let satoshisToDestination = BigInt(0);
    for (const out of outputs) {
        const addresses = Array.isArray(out?.addresses) ? out.addresses : [];
        if (addresses.includes(destination)) {
            satoshisToDestination += BigInt(out?.value ?? 0);
        }
    }

    if (satoshisToDestination <= BigInt(0)) {
        throw new Error("Transaction does not pay the destination address");
    }

    const amountBtc = Number(satoshisToDestination) / 1e8;
    return { amountAsset: amountBtc, confirmations };
}

async function verifyEvmDeposit(params: {
    asset: "ETH" | "USDT";
    network: string;
    txHash: string;
    destinationAddress: string;
}): Promise<Pick<VerifiedDeposit, "amountAsset" | "confirmations">> {
    const apiKey = process.env.ETHERSCAN_API_KEY;
    if (!apiKey) {
        throw new Error("ETHERSCAN_API_KEY is not configured");
    }

    const destination = normalizeEvmAddress(params.destinationAddress);
    const tx = await fetchJson(
        `https://api.etherscan.io/api?module=proxy&action=eth_getTransactionByHash&txhash=${params.txHash}&apikey=${apiKey}`
    );
    const receipt = await fetchJson(
        `https://api.etherscan.io/api?module=proxy&action=eth_getTransactionReceipt&txhash=${params.txHash}&apikey=${apiKey}`
    );
    const latestBlock = await fetchJson(
        `https://api.etherscan.io/api?module=proxy&action=eth_blockNumber&apikey=${apiKey}`
    );

    const txResult = tx?.result;
    const receiptResult = receipt?.result;
    const latestBlockHex = latestBlock?.result;

    if (!txResult || !receiptResult) {
        throw new Error("Transaction not found");
    }

    const status = receiptResult?.status;
    if (status !== "0x1") {
        throw new Error("Transaction reverted");
    }

    const blockNumberHex = receiptResult?.blockNumber;
    if (typeof blockNumberHex !== "string" || typeof latestBlockHex !== "string") {
        throw new Error("Missing block numbers");
    }
    const confirmations = Number(hexToBigInt(latestBlockHex) - hexToBigInt(blockNumberHex) + BigInt(1));

    if (params.asset === "ETH") {
        const to = normalizeEvmAddress(txResult?.to || "");
        if (to !== destination) {
            throw new Error("Transaction destination does not match");
        }

        const valueWei = hexToBigInt(txResult?.value || "0x0");
        if (valueWei <= BigInt(0)) {
            throw new Error("Transaction value is zero");
        }

        const amountEth = Number(valueWei) / 1e18;
        return { amountAsset: amountEth, confirmations };
    }

    const usdtContract = process.env.USDT_ERC20_CONTRACT_ADDRESS;
    if (!usdtContract) {
        throw new Error("USDT_ERC20_CONTRACT_ADDRESS is not configured");
    }

    const transferSig = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";
    const logs = Array.isArray(receiptResult?.logs) ? receiptResult.logs : [];
    const contractAddr = normalizeEvmAddress(usdtContract);
    const destinationNoPrefix = destination.replace(/^0x/, "");

    let value = BigInt(0);
    for (const log of logs) {
        const logAddress = normalizeEvmAddress(log?.address || "");
        if (logAddress !== contractAddr) continue;
        const topics = Array.isArray(log?.topics) ? log.topics : [];
        if (topics[0]?.toLowerCase() !== transferSig) continue;
        const toTopic = String(topics[2] || "").toLowerCase();
        if (!toTopic.endsWith(destinationNoPrefix)) continue;
        value += hexToBigInt(String(log?.data || "0x0"));
    }

    if (value <= BigInt(0)) {
        throw new Error("No USDT transfer to destination found");
    }

    const decimals = Number(process.env.USDT_ERC20_DECIMALS || 6);
    const amountUsdt = Number(value) / Math.pow(10, decimals);
    return { amountAsset: amountUsdt, confirmations };
}

async function verifyTronUsdtDeposit(params: {
    txHash: string;
    destinationAddress: string;
}): Promise<Pick<VerifiedDeposit, "amountAsset" | "confirmations">> {
    const contract = process.env.USDT_TRC20_CONTRACT_ADDRESS;
    if (!contract) {
        throw new Error("USDT_TRC20_CONTRACT_ADDRESS is not configured");
    }

    const info = await fetchJson(`https://apilist.tronscanapi.com/api/transaction-info?hash=${params.txHash}`);
    if (!info || info?.contractRet !== "SUCCESS") {
        throw new Error("Transaction not successful");
    }

    type TronTransfer = {
        contract_address?: string;
        to_address?: string;
        decimals?: number | string;
        amount_str?: string;
    };

    const transfers = (Array.isArray(info?.trc20TransferInfo) ? info.trc20TransferInfo : []) as TronTransfer[];
    const destination = params.destinationAddress.trim();
    const matching = transfers.find(
        (t) => String(t.contract_address) === contract && String(t.to_address) === destination
    );
    if (!matching) {
        throw new Error("No USDT transfer to destination found");
    }

    const decimals = Number(matching.decimals ?? 6);
    const amountStr = String(matching.amount_str ?? "0");
    const amount = Number(amountStr) / Math.pow(10, decimals);
    if (!Number.isFinite(amount) || amount <= 0) {
        throw new Error("Invalid transfer amount");
    }

    const confirmations = info?.confirmed ? 1 : 0;
    return { amountAsset: amount, confirmations };
}

export async function POST(req: NextRequest) {
    try {
        const cookieStore = await cookies();
        const tokenValue = 
            cookieStore.get("next-auth.session-token")?.value || 
            cookieStore.get("__Secure-next-auth.session-token")?.value;

        if (!tokenValue) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        const secret = process.env.NEXTAUTH_SECRET || "fallback-secret-for-development-use-only";
        const decoded = await decode({ token: tokenValue, secret });

        if (!decoded || !decoded.id) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        await dbConnect();
        const userId = decoded.id;
        const { asset, network, txHash, amountUsd: claimedAmountUsdRaw } = await req.json();
        const claimedAmountUsd = Number(claimedAmountUsdRaw);

        if (!asset || !network || !txHash) {
            return NextResponse.json({ message: "Missing required fields" }, { status: 400 });
        }
        if (!["USDT", "BTC", "ETH"].includes(asset)) {
            return NextResponse.json({ message: "Unsupported asset" }, { status: 400 });
        }

        // 1. Check if Transaction Hash has already been processed to prevent double-spending
        const existingDeposit = await Deposit.findOne({ txHash });
        if (existingDeposit) {
            return NextResponse.json({ message: "Transaction Hash has already been processed." }, { status: 400 });
        }

        // 2. Fetch the active company wallet for this asset/network
        const companyWallet = await CompanyWallet.findOne({ asset, network, isActive: true });
        if (!companyWallet) {
            return NextResponse.json({ message: "No active receiving wallet found for this asset/network." }, { status: 400 });
        }

        const networkLower = String(network).toLowerCase();

        const requiredConfirmations =
            asset === "BTC"
                ? Number(process.env.BTC_MIN_CONFIRMATIONS || 1)
                : Number(process.env.ETH_MIN_CONFIRMATIONS || 1);

        let amountAsset = 0;
        let confirmations = 0;
        let assetPriceUsd: number | undefined;
        let amountUsd = Number.isFinite(claimedAmountUsd) && claimedAmountUsd > 0 ? claimedAmountUsd : 0;
        let verificationError: string | null = null;

        try {
            if (asset === "BTC" || networkLower.includes("bitcoin") || networkLower.includes("btc")) {
                const verified = await verifyBtcDeposit({
                    txHash,
                    destinationAddress: companyWallet.address,
                });
                amountAsset = verified.amountAsset;
                confirmations = verified.confirmations;
            } else if (asset === "USDT" && (networkLower.includes("trc20") || networkLower.includes("tron"))) {
                const verified = await verifyTronUsdtDeposit({
                    txHash,
                    destinationAddress: companyWallet.address,
                });
                amountAsset = verified.amountAsset;
                confirmations = verified.confirmations;
            } else if (networkLower.includes("eth") || networkLower.includes("erc20")) {
                const verified = await verifyEvmDeposit({
                    asset: asset as "ETH" | "USDT",
                    network,
                    txHash,
                    destinationAddress: companyWallet.address,
                });
                amountAsset = verified.amountAsset;
                confirmations = verified.confirmations;
            } else {
                throw new Error("Verification provider not configured for this network");
            }

            assetPriceUsd = await getAssetPriceUsd(asset as "BTC" | "ETH" | "USDT");
            amountUsd = amountAsset * assetPriceUsd;
        } catch (err: unknown) {
            verificationError = err instanceof Error ? err.message : "Unknown verification error";
            if (!(Number.isFinite(claimedAmountUsd) && claimedAmountUsd > 0)) {
                return NextResponse.json(
                    { message: "Unable to verify on-chain right now. Please re-submit with a valid amount." },
                    { status: 502 }
                );
            }
        }

        const lowConfirmations = confirmations > 0 && confirmations < requiredConfirmations;
        const reviewNote = verificationError
            ? `Manual verification required: ${verificationError}`
            : lowConfirmations
                ? `Low confirmations: ${confirmations}/${requiredConfirmations}. Admin review required.`
                : undefined;

        const referenceId = generateReferenceId("CRYPTO");

        const deposit = await Deposit.create({
            userId,
            paymentMethod: "crypto",
            asset,
            network,
            amount: amountUsd,
            amountAsset: amountAsset || undefined,
            assetPriceUsd,
            confirmations,
            txHash,
            referenceId,
            status: "pending_admin",
            note: reviewNote,
            verifiedAt: !verificationError && confirmations >= requiredConfirmations ? new Date() : undefined,
        });

        const u = (await User.findById(userId).select("email name").lean()) as unknown as
            | { email?: string; name?: string }
            | null;
        notifyEvent({
            type: "admin_deposit_submitted",
            user: {
                id: String(userId),
                name: String(u?.name || "—"),
                email: String(u?.email || ""),
            },
            amountUsd,
            paymentMethod: "crypto",
            asset: String(asset),
            network: String(network),
            txHash: String(txHash),
            timestamp: new Date(),
        });

        return NextResponse.json(
    {
        message: verificationError
            ? "Deposit submitted for manual admin review."
            : lowConfirmations
                ? "Deposit submitted to admin. Confirmation level is low and requires review."
                : "Deposit verified on-chain and submitted for admin approval.",
        referenceId: deposit.referenceId,
        deposit,
    },
    { status: 202 }
);

    } catch (error: unknown) {
        console.error("Deposit verification error:", error);
        return NextResponse.json(
            { message: error instanceof Error ? error.message : "Internal server error" },
            { status: 500 }
        );
    }
}


