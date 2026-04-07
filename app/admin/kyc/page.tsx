import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import { KycReviewCard } from "./KycReviewCard";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdminFromCookies } from "@/lib/auth";
import { AutoRefresh } from "@/components/ui/auto-refresh";
import { ADMIN_REFRESH_INTERVAL_MS } from "@/lib/refresh";

export default async function AdminKycPage() {
    if (!(await isAdminFromCookies())) {
        redirect("/admin/login");
    }
    await dbConnect();
    
    const pendingUsers = (await User.find({ onboardingStatus: "under_review" }).lean()) as unknown as Array<{
        _id: unknown;
        name: string;
        email: string;
        questionnaire?: unknown;
        personalDetails?: unknown;
        investorProfile?: unknown;
        compliance?: unknown;
        kycDocuments?: unknown;
    }>;

    return (
        <div className="min-h-screen bg-gradient-to-b from-qt-bg via-qt-matte to-qt-darker text-white p-4 sm:p-6 lg:p-8">
            <AutoRefresh everyMs={ADMIN_REFRESH_INTERVAL_MS} />
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-8">
                <h1 className="text-3xl font-serif text-qt-gold uppercase tracking-widest">KYC Review Dashboard</h1>
                <Link href="/admin" className="text-xs font-bold uppercase tracking-widest text-qt-gold hover:text-white transition-colors">
                    Back
                </Link>
            </div>
            
            {pendingUsers.length === 0 ? (
                <div className="bg-white/5 border border-white/10 rounded-lg p-12 text-center text-neutral-400">
                    No pending KYC applications to review.
                </div>
            ) : (
                <div className="space-y-8">
                    {pendingUsers.map((user) => (
                        <KycReviewCard
                            key={String((user as { _id: unknown })._id)}
                            user={JSON.parse(JSON.stringify(user))}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
