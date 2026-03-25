import Link from "next/link";
import { redirect } from "next/navigation";
import dbConnect from "@/lib/mongodb";
import { isAdminFromCookies } from "@/lib/auth";
import User from "@/models/User";
import Portfolio from "@/models/Portfolio";
import { addManagerUpdate, setAllocations, setManagerMeta } from "./actions";
import { FormSubmitButton } from "@/components/ui/form-submit-button";

export default async function AdminPortfolioPage() {
    if (!(await isAdminFromCookies())) {
        redirect("/dashboard");
    }

    await dbConnect();

    const users = (await User.find({}).select("name email createdAt").sort({ createdAt: -1 }).lean()) as unknown as Array<{
        _id: unknown;
        name: string;
        email: string;
    }>;

    const userIds = users.map((u) => String(u._id));
    type PortfolioRow = {
        userId: unknown;
        allocations?: Array<{ category?: string; percentage?: number; value?: number; color?: string }>;
        managerUpdate?: { cioName?: string; cioTitle?: string; month?: string; updates?: Array<{ title?: string; content?: string }> };
    };

    const portfolios = (await Portfolio.find({ userId: { $in: userIds } }).lean()) as unknown as PortfolioRow[];

    const portfolioByUserId = new Map<string, PortfolioRow>();
    for (const p of portfolios) portfolioByUserId.set(String(p.userId), p);

    return (
        <div className="min-h-screen bg-gradient-to-b from-qt-bg via-qt-matte to-qt-darker text-white p-4 sm:p-6 lg:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-8">
                <div>
                    <h1 className="text-3xl font-serif text-qt-gold uppercase tracking-widest">Allocations & Updates</h1>
                    <p className="text-sm text-neutral-400 mt-2">Manage asset allocation and manager messages per user.</p>
                </div>
                <Link href="/admin" className="text-xs font-bold uppercase tracking-widest text-qt-gold hover:text-white transition-colors">
                    Back
                </Link>
            </div>

            <div className="space-y-4">
                {users.map((u) => {
                    const uid = String(u._id);
                    const p = portfolioByUserId.get(uid);
                    const allocationsJson = JSON.stringify(p?.allocations || [], null, 2);
                    const cioName = String(p?.managerUpdate?.cioName || "");
                    const cioTitle = String(p?.managerUpdate?.cioTitle || "");
                    const month = String(p?.managerUpdate?.month || "");

                    return (
                        <div key={uid} className="bg-black/20 border border-white/10 rounded-lg p-6">
                            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                                <div className="min-w-0">
                                    <div className="text-white font-semibold truncate">{u.name || u.email}</div>
                                    <div className="text-xs text-neutral-500 font-mono truncate">{u.email}</div>
                                </div>

                                <div className="flex flex-col sm:flex-row gap-4">
                                    <details className="text-left">
                                        <summary className="text-xs font-bold uppercase tracking-widest text-qt-gold hover:text-white cursor-pointer">
                                            Manager Update
                                        </summary>
                                        <div className="mt-3 bg-qt-matte border border-white/10 rounded-lg p-4 w-full max-w-2xl space-y-4">
                                            <form
                                                action={async (formData) => {
                                                    "use server";
                                                    await setManagerMeta({
                                                        userId: uid,
                                                        cioName: String(formData.get("cioName") || ""),
                                                        cioTitle: String(formData.get("cioTitle") || ""),
                                                        month: String(formData.get("month") || ""),
                                                    });
                                                }}
                                                className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end"
                                            >
                                                <div>
                                                    <label className="block text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">CIO Name</label>
                                                    <input
                                                        name="cioName"
                                                        defaultValue={cioName}
                                                        className="w-full bg-black/30 border border-white/10 rounded px-3 py-2 text-white text-sm outline-none focus:border-qt-gold"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">CIO Title</label>
                                                    <input
                                                        name="cioTitle"
                                                        defaultValue={cioTitle}
                                                        className="w-full bg-black/30 border border-white/10 rounded px-3 py-2 text-white text-sm outline-none focus:border-qt-gold"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">Month</label>
                                                    <input
                                                        name="month"
                                                        defaultValue={month}
                                                        placeholder="March 2026"
                                                        className="w-full bg-black/30 border border-white/10 rounded px-3 py-2 text-white text-sm outline-none focus:border-qt-gold"
                                                    />
                                                </div>
                                                <FormSubmitButton
                                                    label="Save Manager Meta"
                                                    pendingLabel="Saving..."
                                                    className="md:col-span-3 bg-qt-gold text-black py-2 rounded font-bold uppercase tracking-widest hover:bg-yellow-500 transition-colors"
                                                />
                                            </form>

                                            <div className="h-px bg-white/10"></div>

                                            <form
                                                action={async (formData) => {
                                                    "use server";
                                                    await addManagerUpdate({
                                                        userId: uid,
                                                        title: String(formData.get("title") || ""),
                                                        content: String(formData.get("content") || ""),
                                                    });
                                                }}
                                                className="space-y-3"
                                            >
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                    <div>
                                                        <label className="block text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">Title</label>
                                                        <input
                                                            name="title"
                                                            placeholder="Withdrawal fee notice"
                                                            className="w-full bg-black/30 border border-white/10 rounded px-3 py-2 text-white text-sm outline-none focus:border-qt-gold"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-[10px] uppercase tracking-widest text-neutral-500 font-bold mb-1">Message</label>
                                                        <input
                                                            name="content"
                                                            placeholder="Please note a withdrawal fee applies..."
                                                            className="w-full bg-black/30 border border-white/10 rounded px-3 py-2 text-white text-sm outline-none focus:border-qt-gold"
                                                        />
                                                    </div>
                                                </div>
                                                <FormSubmitButton
                                                    label="Post Manager Update"
                                                    pendingLabel="Posting..."
                                                    className="w-full border border-white/10 text-white py-2 rounded font-bold uppercase tracking-widest hover:border-qt-gold hover:text-qt-gold transition-colors"
                                                />
                                            </form>
                                        </div>
                                    </details>

                                    <details className="text-left">
                                        <summary className="text-xs font-bold uppercase tracking-widest text-qt-gold hover:text-white cursor-pointer">
                                            Allocations
                                        </summary>
                                        <div className="mt-3 bg-qt-matte border border-white/10 rounded-lg p-4 w-full max-w-2xl space-y-3">
                                            <form
                                                action={async (formData) => {
                                                    "use server";
                                                    await setAllocations({
                                                        userId: uid,
                                                        allocationsJson: String(formData.get("allocationsJson") || "[]"),
                                                    });
                                                }}
                                                className="space-y-3"
                                            >
                                                <label className="block text-[10px] uppercase tracking-widest text-neutral-500 font-bold">
                                                    Allocations JSON
                                                </label>
                                                <textarea
                                                    name="allocationsJson"
                                                    defaultValue={allocationsJson}
                                                    rows={10}
                                                    className="w-full bg-black/30 border border-white/10 rounded px-3 py-2 text-white font-mono text-xs outline-none focus:border-qt-gold"
                                                />
                                                <FormSubmitButton
                                                    label="Save Allocations"
                                                    pendingLabel="Saving..."
                                                    className="w-full bg-qt-gold text-black py-2 rounded font-bold uppercase tracking-widest hover:bg-yellow-500 transition-colors"
                                                />
                                            </form>
                                        </div>
                                    </details>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
