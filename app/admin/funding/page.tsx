import Link from "next/link";
import { redirect } from "next/navigation";
import dbConnect from "@/lib/mongodb";
import { isAdminFromCookies } from "@/lib/auth";
import FundingSettings from "@/models/FundingSettings";
import { revalidatePath } from "next/cache";
import { FormSubmitButton } from "@/components/ui/form-submit-button";

async function save(formData: FormData) {
    "use server";
    if (!(await isAdminFromCookies())) return;
    await dbConnect();
    const eTransferEmail = String(formData.get("eTransferEmail") || "").trim();
    const eTransferQuestion = String(formData.get("eTransferQuestion") || "").trim();
    const eTransferAnswer = String(formData.get("eTransferAnswer") || "").trim();

    await FundingSettings.findOneAndUpdate(
        { key: "default" },
        {
            key: "default",
            eTransferEmail,
            eTransferQuestion,
            eTransferAnswer,
            updatedAt: new Date(),
        },
        { upsert: true }
    );

    revalidatePath("/dashboard/capital");
    revalidatePath("/admin/funding");
}

export default async function AdminFundingPage() {
    if (!(await isAdminFromCookies())) {
        redirect("/dashboard");
    }

    await dbConnect();
    const settings = (await FundingSettings.findOne({ key: "default" }).lean()) as unknown as
        | {
              eTransferEmail?: string;
              eTransferQuestion?: string;
              eTransferAnswer?: string;
          }
        | null;

    return (
        <div className="min-h-screen bg-gradient-to-b from-qt-bg via-qt-matte to-qt-darker text-white p-4 sm:p-6 lg:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-8">
                <div>
                    <h1 className="text-3xl font-serif text-qt-gold uppercase tracking-widest">Funding Settings</h1>
                    <p className="text-sm text-neutral-400 mt-2">Manage e-transfer details shown to users.</p>
                </div>
                <Link href="/admin" className="text-xs font-bold uppercase tracking-widest text-qt-gold hover:text-white transition-colors">
                    Back
                </Link>
            </div>

            <div className="max-w-2xl bg-qt-dark/50 border border-white/10 rounded-lg p-6">
                <form action={save} className="space-y-5">
                    <div>
                        <label className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-2">
                            E-Transfer Email
                        </label>
                        <input
                            name="eTransferEmail"
                            defaultValue={String(settings?.eTransferEmail || "")}
                            className="w-full h-12 px-4 rounded-sm border border-white/10 bg-qt-matte focus:border-qt-gold focus:ring-1 focus:ring-qt-gold outline-none text-white transition-colors"
                            placeholder="payments@trustvest.com"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-2">
                            Security Question
                        </label>
                        <input
                            name="eTransferQuestion"
                            defaultValue={String(settings?.eTransferQuestion || "")}
                            className="w-full h-12 px-4 rounded-sm border border-white/10 bg-qt-matte focus:border-qt-gold focus:ring-1 focus:ring-qt-gold outline-none text-white transition-colors"
                            placeholder="What is the code?"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold uppercase tracking-widest text-neutral-400 mb-2">
                            Security Answer
                        </label>
                        <input
                            name="eTransferAnswer"
                            defaultValue={String(settings?.eTransferAnswer || "")}
                            className="w-full h-12 px-4 rounded-sm border border-white/10 bg-qt-matte focus:border-qt-gold focus:ring-1 focus:ring-qt-gold outline-none text-white transition-colors"
                            placeholder="TRUSTVEST"
                        />
                    </div>

                    <FormSubmitButton
                        label="Save Settings"
                        pendingLabel="Saving..."
                        className="w-full bg-qt-gold hover:bg-qt-goldBright text-black font-bold text-xs tracking-widest uppercase py-3 rounded-sm transition-colors"
                    />
                </form>
            </div>
        </div>
    );
}
