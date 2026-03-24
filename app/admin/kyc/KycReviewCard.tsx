"use client";

import Image from "next/image";
import { useTransition } from "react";
import { reviewKyc } from "./actions";

type KycUser = {
    _id: string;
    name: string;
    email: string;
    questionnaire?: {
        riskTolerance?: string;
        returnExpectation?: string | number;
    } | null;
    personalDetails?: {
        dateOfBirth?: string;
        residentialAddress?: string;
        city?: string;
        country?: string;
        occupation?: string;
        employer?: string;
    } | null;
    investorProfile?: {
        investmentObjective?: string;
        investmentExperience?: string;
        investmentRange?: string;
        liquidityNeeds?: string;
        riskTolerance?: string;
    } | null;
    compliance?: {
        sourceOfFunds?: string;
        pepStatus?: string;
        illegalActivity?: string;
        riskDisclosureAccepted?: boolean;
    } | null;
    kycDocuments?: {
        frontIdUrl?: string;
        backIdUrl?: string;
        selfieUrl?: string;
        proofOfAddressUrl?: string;
    } | null;
};

export function KycReviewCard({ user }: { user: KycUser }) {
    const [isPending, startTransition] = useTransition();

    const handleAction = (action: "approved" | "rejected") => {
        startTransition(async () => {
            await reviewKyc(user._id, action);
        });
    };

    return (
        <div className="bg-qt-dark/50 border border-white/10 rounded-lg overflow-hidden flex flex-col md:flex-row">
            <div className="p-6 md:w-1/3 border-r border-white/10 bg-white/5">
                <h2 className="text-xl font-bold text-white mb-1">{user.name}</h2>
                <p className="text-sm text-neutral-400 mb-6">{user.email}</p>
                
                <h3 className="text-sm font-semibold text-qt-gold uppercase tracking-wider mb-3 border-b border-white/10 pb-2">Questionnaire</h3>
                <dl className="space-y-2 text-sm">
                    <div>
                        <dt className="text-neutral-500">Risk Tolerance</dt>
                        <dd className="font-medium capitalize">{user.questionnaire?.riskTolerance}</dd>
                    </div>
                    <div>
                        <dt className="text-neutral-500">Expected Annual Profit Return</dt>
                        <dd className="font-medium">{user.questionnaire?.returnExpectation}%</dd>
                    </div>
                </dl>

                <div className="mt-8 flex gap-4">
                    <button 
                        onClick={() => handleAction("approved")}
                        disabled={isPending}
                        className="flex-1 bg-green-500/10 hover:bg-green-500/20 text-green-500 border border-green-500/50 py-2 rounded font-semibold transition-colors disabled:opacity-50"
                    >
                        Approve
                    </button>
                    <button 
                        onClick={() => handleAction("rejected")}
                        disabled={isPending}
                        className="flex-1 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/50 py-2 rounded font-semibold transition-colors disabled:opacity-50"
                    >
                        Reject
                    </button>
                </div>
            </div>
            
            <div className="p-6 md:w-2/3 grid grid-cols-1 sm:grid-cols-2 gap-4 bg-qt-matte">
                <div className="sm:col-span-2 bg-black/30 border border-white/5 rounded p-4">
                    <h3 className="text-xs font-semibold text-qt-gold uppercase tracking-wider mb-3 border-b border-white/10 pb-2">Submitted Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                            <p className="text-neutral-500 text-xs uppercase tracking-widest font-bold mb-2">Personal</p>
                            <dl className="space-y-1">
                                <div className="flex justify-between gap-4">
                                    <dt className="text-neutral-500">DOB</dt>
                                    <dd className="text-neutral-200">{user.personalDetails?.dateOfBirth || "—"}</dd>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <dt className="text-neutral-500">City</dt>
                                    <dd className="text-neutral-200">{user.personalDetails?.city || "—"}</dd>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <dt className="text-neutral-500">Country</dt>
                                    <dd className="text-neutral-200">{user.personalDetails?.country || "—"}</dd>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <dt className="text-neutral-500">Occupation</dt>
                                    <dd className="text-neutral-200">{user.personalDetails?.occupation || "—"}</dd>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <dt className="text-neutral-500">Employer</dt>
                                    <dd className="text-neutral-200">{user.personalDetails?.employer || "—"}</dd>
                                </div>
                                <div className="pt-2">
                                    <dt className="text-neutral-500">Address</dt>
                                    <dd className="text-neutral-200 break-words">{user.personalDetails?.residentialAddress || "—"}</dd>
                                </div>
                            </dl>
                        </div>
                        <div>
                            <p className="text-neutral-500 text-xs uppercase tracking-widest font-bold mb-2">Investor Profile</p>
                            <dl className="space-y-1">
                                <div className="flex justify-between gap-4">
                                    <dt className="text-neutral-500">Objective</dt>
                                    <dd className="text-neutral-200">{user.investorProfile?.investmentObjective || "—"}</dd>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <dt className="text-neutral-500">Experience</dt>
                                    <dd className="text-neutral-200">{user.investorProfile?.investmentExperience || "—"}</dd>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <dt className="text-neutral-500">Range</dt>
                                    <dd className="text-neutral-200">{user.investorProfile?.investmentRange || "—"}</dd>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <dt className="text-neutral-500">Liquidity</dt>
                                    <dd className="text-neutral-200">{user.investorProfile?.liquidityNeeds || "—"}</dd>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <dt className="text-neutral-500">Risk</dt>
                                    <dd className="text-neutral-200">{user.investorProfile?.riskTolerance || user.questionnaire?.riskTolerance || "—"}</dd>
                                </div>
                            </dl>
                            <div className="mt-4">
                                <p className="text-neutral-500 text-xs uppercase tracking-widest font-bold mb-2">Compliance</p>
                                <dl className="space-y-1">
                                    <div className="flex justify-between gap-4">
                                        <dt className="text-neutral-500">Source</dt>
                                        <dd className="text-neutral-200 break-words">{user.compliance?.sourceOfFunds || "—"}</dd>
                                    </div>
                                    <div className="flex justify-between gap-4">
                                        <dt className="text-neutral-500">PEP</dt>
                                        <dd className="text-neutral-200">{user.compliance?.pepStatus || "—"}</dd>
                                    </div>
                                    <div className="flex justify-between gap-4">
                                        <dt className="text-neutral-500">Illegal</dt>
                                        <dd className="text-neutral-200">{user.compliance?.illegalActivity || "—"}</dd>
                                    </div>
                                    <div className="flex justify-between gap-4">
                                        <dt className="text-neutral-500">Risk</dt>
                                        <dd className="text-neutral-200">{user.compliance?.riskDisclosureAccepted ? "accepted" : "—"}</dd>
                                    </div>
                                </dl>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="space-y-2">
                    <p className="text-sm text-neutral-400 font-medium">ID Front</p>
                    <div className="aspect-video bg-black/50 rounded overflow-hidden relative border border-white/5">
                        {user.kycDocuments?.frontIdUrl ? (
                            <Image
                                src={user.kycDocuments.frontIdUrl}
                                alt="ID Front"
                                fill
                                unoptimized
                                className="object-cover"
                            />
                        ) : null}
                    </div>
                </div>
                <div className="space-y-2">
                    <p className="text-sm text-neutral-400 font-medium">ID Back</p>
                    <div className="aspect-video bg-black/50 rounded overflow-hidden relative border border-white/5">
                        {user.kycDocuments?.backIdUrl ? (
                            <Image
                                src={user.kycDocuments.backIdUrl}
                                alt="ID Back"
                                fill
                                unoptimized
                                className="object-cover"
                            />
                        ) : null}
                    </div>
                </div>
                <div className="space-y-2 sm:col-span-2">
                    <p className="text-sm text-neutral-400 font-medium">Selfie with ID</p>
                    <div className="aspect-video sm:aspect-[21/9] bg-black/50 rounded overflow-hidden relative border border-white/5 flex items-center justify-center">
                        {user.kycDocuments?.selfieUrl ? (
                            <Image
                                src={user.kycDocuments.selfieUrl}
                                alt="Selfie"
                                fill
                                unoptimized
                                className="object-contain"
                            />
                        ) : null}
                    </div>
                </div>
                <div className="space-y-2 sm:col-span-2">
                    <p className="text-sm text-neutral-400 font-medium">Proof of Address</p>
                    <div className="bg-black/40 border border-white/5 rounded p-4 text-sm text-neutral-300">
                        {user.kycDocuments?.proofOfAddressUrl ? (
                            <a
                                href={user.kycDocuments.proofOfAddressUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-qt-gold hover:text-white transition-colors underline underline-offset-4"
                            >
                                View document
                            </a>
                        ) : (
                            <span className="text-neutral-500">Not provided</span>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
