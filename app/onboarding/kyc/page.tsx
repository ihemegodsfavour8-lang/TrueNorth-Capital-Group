"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Icons } from "@/components/ui/icons";
import { logoutUser } from "@/lib/client/logout";
import { APP_NAME } from "@/lib/branding";

type PersonalDetails = {
    dateOfBirth: string;
    residentialAddress: string;
    city: string;
    country: string;
    occupation: string;
    employer: string;
};

type InvestorProfile = {
    investmentObjective: "capital_preservation" | "balanced_growth" | "growth" | "";
    investmentExperience: "beginner" | "intermediate" | "experienced" | "";
    investmentRange: string;
    liquidityNeeds: "short_term" | "medium_term" | "long_term" | "";
    riskTolerance: "low" | "moderate" | "high" | "";
};

type Compliance = {
    sourceOfFunds: string;
    pepStatus: "yes" | "no" | "";
    illegalActivity: "yes" | "no" | "";
    riskDisclosureAccepted: boolean;
};

const COUNTRIES = [
    "Canada",
    "United States",
    "United Kingdom",
    "Australia",
    "Germany",
    "France",
    "Netherlands",
    "Switzerland",
    "United Arab Emirates",
    "Nigeria",
    "South Africa",
    "India",
    "Singapore",
    "Hong Kong",
];

const STEP_LABELS: Record<3 | 4 | 5 | 6 | 7 | 8, string> = {
    3: "Identity Verification",
    4: "Government Identification",
    5: "Proof of Address",
    6: "Investor Preferences",
    7: "Compliance Declarations",
    8: "Review & Submit",
};

function formatChoice(value: string) {
    return value
        .replaceAll("_", " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function OnboardingKycPage() {
    const router = useRouter();
    const [step, setStep] = useState<3 | 4 | 5 | 6 | 7 | 8>(3);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    const [personal, setPersonal] = useState<PersonalDetails>({
        dateOfBirth: "",
        residentialAddress: "",
        city: "",
        country: "",
        occupation: "",
        employer: "",
    });

    const [files, setFiles] = useState<{
        frontId: File | null;
        backId: File | null;
        selfie: File | null;
        proofOfAddress: File | null;
    }>({
        frontId: null,
        backId: null,
        selfie: null,
        proofOfAddress: null,
    });

    const [investor, setInvestor] = useState<InvestorProfile>({
        investmentObjective: "",
        investmentExperience: "",
        investmentRange: "",
        liquidityNeeds: "",
        riskTolerance: "",
    });

    const [compliance, setCompliance] = useState<Compliance>({
        sourceOfFunds: "",
        pepStatus: "",
        illegalActivity: "",
        riskDisclosureAccepted: false,
    });

    const progress = useMemo(() => ((step - 2) / 6) * 100, [step]);

    useEffect(() => {
        const run = async () => {
            const res = await fetch("/api/user/me");
            if (!res.ok) router.push("/login");
        };
        void run();
    }, [router]);

    const handleFileChange = (
        e: React.ChangeEvent<HTMLInputElement>,
        key: keyof typeof files
    ) => {
        if (e.target.files?.[0]) {
            setFiles((prev) => ({ ...prev, [key]: e.target.files![0] }));
        }
    };

    const validateCurrentStep = () => {
        setError("");

        if (step === 3) {
            if (
                !personal.dateOfBirth ||
                !personal.city.trim() ||
                !personal.residentialAddress.trim() ||
                !personal.country.trim() ||
                !personal.occupation.trim()
            ) {
                setError("Please complete all required identity and residency fields.");
                return false;
            }
        }

        if (step === 4) {
            if (!files.frontId || !files.backId || !files.selfie) {
                setError("Please upload your government ID front, back, and selfie holding ID.");
                return false;
            }
        }

        if (step === 5) {
            if (!files.proofOfAddress) {
                setError("Please upload a valid proof of address document.");
                return false;
            }
        }

        if (step === 6) {
            if (
                !investor.investmentObjective ||
                !investor.investmentExperience ||
                !investor.investmentRange ||
                !investor.liquidityNeeds ||
                !investor.riskTolerance
            ) {
                setError("Please complete your investor suitability profile.");
                return false;
            }
        }

        if (step === 7) {
            if (
                !compliance.sourceOfFunds.trim() ||
                !compliance.pepStatus ||
                !compliance.illegalActivity ||
                !compliance.riskDisclosureAccepted
            ) {
                setError("Please complete all compliance declarations and accept the risk disclosure.");
                return false;
            }
        }

        return true;
    };

    const next = () => {
        if (!validateCurrentStep()) return;
        setStep((s) => Math.min(8, s + 1) as typeof step);
    };

    const back = () => {
        setError("");
        setStep((s) => Math.max(3, s - 1) as typeof step);
    };

    const handleLogout = async () => {
        if (isLoggingOut) return;
        setIsLoggingOut(true);
        await logoutUser("/login");
    };

    const submit = async () => {
        setIsSubmitting(true);
        setError("");

        try {
            if (!files.frontId || !files.backId || !files.selfie || !files.proofOfAddress) {
                throw new Error("Please upload all required documents.");
            }

            if (!compliance.riskDisclosureAccepted) {
                throw new Error("Risk disclosure acceptance is required.");
            }

            const data = new FormData();
            data.append("riskTolerance", investor.riskTolerance);
            data.append("returnExpectation", "");
            data.append("personalDetails", JSON.stringify(personal));
            data.append("investorProfile", JSON.stringify(investor));
            data.append("compliance", JSON.stringify(compliance));
            data.append("frontId", files.frontId);
            data.append("backId", files.backId);
            data.append("selfie", files.selfie);
            data.append("proofOfAddress", files.proofOfAddress);

            const res = await fetch("/api/onboarding/submit", {
                method: "POST",
                body: data,
            });

            const resp = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(resp.message || "Submission failed");

            router.push("/onboarding");
            router.refresh();
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Submission failed");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_18%_12%,rgba(255,209,102,0.14),transparent_45%),radial-gradient(circle_at_85%_2%,rgba(255,255,255,0.12),transparent_40%),linear-gradient(180deg,#0B1735_0%,#091737_42%,#060C1D_100%)] text-white">
            <div className="pointer-events-none absolute inset-0 opacity-[0.14] [background-image:linear-gradient(to_right,rgba(255,255,255,0.12)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:64px_64px]" />
            <div className="pointer-events-none absolute -left-24 top-16 h-64 w-64 rounded-full bg-qt-gold/20 blur-[90px]" />
            <div className="pointer-events-none absolute -right-20 top-28 h-72 w-72 rounded-full bg-white/10 blur-[110px]" />

            <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-6 pt-6 lg:px-10">
                <Link
                    href="/onboarding/start"
                    className="inline-flex items-center gap-3 rounded-full border border-white/15 bg-white/5 px-4 py-2 backdrop-blur-md"
                >
                    <Icons.logo className="h-6 text-qt-gold" />
                </Link>

                <button
                    type="button"
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-black/30 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-neutral-300 transition-colors hover:border-red-500/40 hover:text-red-300 disabled:opacity-50"
                >
                    <Icons.logout className="h-4 w-4" />
                    Logout
                </button>
            </header>

            <main className="relative z-10 mx-auto flex min-h-[calc(100vh-88px)] w-full max-w-6xl items-center px-6 pb-10 pt-6 lg:px-10 lg:pb-16 lg:pt-10">
                <div className="w-full max-w-4xl rounded-2xl border border-white/15 bg-gradient-to-br from-[#102654]/85 via-[#0C214C]/82 to-[#081733]/88 p-8 shadow-[0_30px_90px_-45px_rgba(0,0,0,0.85)] backdrop-blur-xl sm:p-10">
                    <div className="mb-8 text-center">
                        <div className="inline-flex items-center gap-2 rounded-full border border-qt-gold/35 bg-qt-gold/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-qt-gold">
                            <Icons.shield className="h-3.5 w-3.5" />
                            Compliance Onboarding
                        </div>

                        <h1 className="mt-4 font-serif text-3xl tracking-[0.08em] uppercase text-white sm:text-4xl">
                            Investor Onboarding & Compliance
                        </h1>

                        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-neutral-300 sm:text-base">
                            All information is encrypted and used solely for identity verification,
                            compliance screening, and client suitability assessment.
                        </p>

                        <div className="mt-3 inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-neutral-400">
                            <Icons.shield className="h-3.5 w-3.5 text-qt-gold" />
                            Secure onboarding session
                        </div>
                    </div>

                    <div className="mb-3 flex items-center justify-between gap-3 text-[11px] font-bold uppercase tracking-[0.16em] text-neutral-400">
                        <span>
                            Step {step - 2} of 6
                        </span>
                        <span>{STEP_LABELS[step]}</span>
                    </div>

                    <div className="mb-8 h-2 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                            className="h-full bg-qt-gold transition-all duration-300"
                            style={{ width: `${progress}%` }}
                        />
                    </div>

                    {error ? (
                        <div className="mb-6 rounded-md border border-red-500/50 bg-red-500/10 p-4 text-sm text-red-300">
                            {error}
                        </div>
                    ) : null}

                    {step === 3 && (
                        <div className="space-y-6">
                            <h2 className="text-xl font-semibold text-qt-gold">
                                Step 3 — Identity Verification
                            </h2>

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-xs font-bold uppercase tracking-widest text-neutral-400">
                                        Date of Birth
                                    </label>
                                    <input
                                        type="date"
                                        required
                                        className="h-12 w-full rounded-sm border border-white/5 bg-qt-matte px-4 outline-none focus:border-qt-gold"
                                        value={personal.dateOfBirth}
                                        onChange={(e) =>
                                            setPersonal({ ...personal, dateOfBirth: e.target.value })
                                        }
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-xs font-bold uppercase tracking-widest text-neutral-400">
                                        City
                                    </label>
                                    <input
                                        required
                                        className="h-12 w-full rounded-sm border border-white/5 bg-qt-matte px-4 outline-none focus:border-qt-gold"
                                        value={personal.city}
                                        onChange={(e) =>
                                            setPersonal({ ...personal, city: e.target.value })
                                        }
                                    />
                                </div>

                                <div className="md:col-span-2">
                                    <label className="mb-2 block text-xs font-bold uppercase tracking-widest text-neutral-400">
                                        Address
                                    </label>
                                    <input
                                        required
                                        className="h-12 w-full rounded-sm border border-white/5 bg-qt-matte px-4 outline-none focus:border-qt-gold"
                                        value={personal.residentialAddress}
                                        onChange={(e) =>
                                            setPersonal({
                                                ...personal,
                                                residentialAddress: e.target.value,
                                            })
                                        }
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-xs font-bold uppercase tracking-widest text-neutral-400">
                                        Country
                                    </label>
                                    <select
                                        required
                                        className="h-12 w-full rounded-sm border border-white/5 bg-qt-matte px-4 outline-none focus:border-qt-gold"
                                        value={personal.country}
                                        onChange={(e) =>
                                            setPersonal({ ...personal, country: e.target.value })
                                        }
                                    >
                                        <option value="" disabled>
                                            Select country
                                        </option>
                                        {COUNTRIES.map((country) => (
                                            <option key={country} value={country}>
                                                {country}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-2 block text-xs font-bold uppercase tracking-widest text-neutral-400">
                                        Occupation
                                    </label>
                                    <input
                                        required
                                        className="h-12 w-full rounded-sm border border-white/5 bg-qt-matte px-4 outline-none focus:border-qt-gold"
                                        value={personal.occupation}
                                        onChange={(e) =>
                                            setPersonal({ ...personal, occupation: e.target.value })
                                        }
                                    />
                                </div>

                                <div className="md:col-span-2">
                                    <label className="mb-2 block text-xs font-bold uppercase tracking-widest text-neutral-400">
                                        Employer (Optional)
                                    </label>
                                    <input
                                        className="h-12 w-full rounded-sm border border-white/5 bg-qt-matte px-4 outline-none focus:border-qt-gold"
                                        value={personal.employer}
                                        onChange={(e) =>
                                            setPersonal({ ...personal, employer: e.target.value })
                                        }
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {step === 4 && (
                        <div className="space-y-6">
                            <h2 className="text-xl font-semibold text-qt-gold">
                                Step 4 — Government Identification
                            </h2>

                            <p className="text-sm text-neutral-400">
                                Upload clear, valid identification documents for verification.
                            </p>

                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-neutral-300">
                                        Government ID (Front)
                                    </label>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        required
                                        onChange={(e) => handleFileChange(e, "frontId")}
                                        className="w-full text-sm text-neutral-400 file:mr-4 file:rounded file:border-0 file:bg-qt-gold/10 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-qt-gold hover:file:bg-qt-gold/20"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium text-neutral-300">
                                        Government ID (Back)
                                    </label>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        required
                                        onChange={(e) => handleFileChange(e, "backId")}
                                        className="w-full text-sm text-neutral-400 file:mr-4 file:rounded file:border-0 file:bg-qt-gold/10 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-qt-gold hover:file:bg-qt-gold/20"
                                    />
                                </div>

                                <div className="md:col-span-2">
                                    <label className="mb-2 block text-sm font-medium text-neutral-300">
                                        Selfie Holding ID
                                    </label>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        required
                                        onChange={(e) => handleFileChange(e, "selfie")}
                                        className="w-full text-sm text-neutral-400 file:mr-4 file:rounded file:border-0 file:bg-qt-gold/10 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-qt-gold hover:file:bg-qt-gold/20"
                                    />
                                </div>
                            </div>


                        </div>
                    )}

                    {step === 5 && (
                        <div className="space-y-6">
                            <h2 className="text-xl font-semibold text-qt-gold">
                                Step 5 — Proof of Address
                            </h2>

                            <p className="text-sm text-neutral-400">
                                Upload a utility bill, bank statement, or approved address document issued
                                within the last 3 months.
                            </p>

                            <input
                                type="file"
                                accept="image/*,application/pdf"
                                required
                                onChange={(e) => handleFileChange(e, "proofOfAddress")}
                                className="w-full text-sm text-neutral-400 file:mr-4 file:rounded file:border-0 file:bg-qt-gold/10 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-qt-gold hover:file:bg-qt-gold/20"
                            />
                        </div>
                    )}

                    {step === 6 && (
                        <div className="space-y-6">
                            <h2 className="text-xl font-semibold text-qt-gold">
                                Step 6 — Investor Preferences
                            </h2>

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-xs font-bold uppercase tracking-widest text-neutral-400">
                                        Investment Objective
                                    </label>
                                    <select
                                        required
                                        className="h-12 w-full rounded-sm border border-white/5 bg-qt-matte px-4 outline-none focus:border-qt-gold"
                                        value={investor.investmentObjective}
                                        onChange={(e) =>
                                            setInvestor({
                                                ...investor,
                                                investmentObjective: e.target.value as InvestorProfile["investmentObjective"],
                                            })
                                        }
                                    >
                                        <option value="" disabled>Select</option>
                                        <option value="capital_preservation">Capital Preservation</option>
                                        <option value="balanced_growth">Balanced Growth</option>
                                        <option value="growth">Growth</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-2 block text-xs font-bold uppercase tracking-widest text-neutral-400">
                                        Investment Experience
                                    </label>
                                    <select
                                        required
                                        className="h-12 w-full rounded-sm border border-white/5 bg-qt-matte px-4 outline-none focus:border-qt-gold"
                                        value={investor.investmentExperience}
                                        onChange={(e) =>
                                            setInvestor({
                                                ...investor,
                                                investmentExperience: e.target.value as InvestorProfile["investmentExperience"],
                                            })
                                        }
                                    >
                                        <option value="" disabled>Select</option>
                                        <option value="beginner">Beginner</option>
                                        <option value="intermediate">Intermediate</option>
                                        <option value="experienced">Experienced</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-2 block text-xs font-bold uppercase tracking-widest text-neutral-400">
                                        Investment Range
                                    </label>
                                    <select
                                        required
                                        className="h-12 w-full rounded-sm border border-white/5 bg-qt-matte px-4 outline-none focus:border-qt-gold"
                                        value={investor.investmentRange}
                                        onChange={(e) =>
                                            setInvestor({ ...investor, investmentRange: e.target.value })
                                        }
                                    >
                                        <option value="" disabled>Select</option>
                                        <option value="0-5000">$0 – $5,000</option>
                                        <option value="5000-25000">$5,000 – $25,000</option>
                                        <option value="25000-100000">$25,000 – $100,000</option>
                                        <option value="100000+">$100,000+</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold tracking-widest text-neutral-400 uppercase mb-2">
                                        Investment Timeframe
                                    </label>

                                    <select
                                        required
                                        className="w-full h-12 px-4 rounded-sm border border-white/5 bg-qt-matte outline-none focus:border-qt-gold"
                                        value={investor.liquidityNeeds}
                                        onChange={(e) =>
                                            setInvestor({
                                                ...investor,
                                                liquidityNeeds: e.target.value as InvestorProfile["liquidityNeeds"],
                                            })
                                        }
                                    >
                                        <option value="" disabled>Select timeframe</option>
                                        <option value="short_term">Short-term (2–6 months)</option>
                                        <option value="medium_term">Medium-term (6–12 years)</option>
                                        <option value="long_term">Long-term (2+ years)</option>
                                    </select>
                                </div>

                                <div className="md:col-span-2">
                                    <label className="mb-2 block text-xs font-bold uppercase tracking-widest text-neutral-400">
                                        Risk Tolerance
                                    </label>
                                    <select
                                        required
                                        className="h-12 w-full rounded-sm border border-white/5 bg-qt-matte px-4 outline-none focus:border-qt-gold"
                                        value={investor.riskTolerance}
                                        onChange={(e) =>
                                            setInvestor({
                                                ...investor,
                                                riskTolerance: e.target.value as InvestorProfile["riskTolerance"],
                                            })
                                        }
                                    >
                                        <option value="" disabled>Select</option>
                                        <option value="low">Low</option>
                                        <option value="moderate">Moderate</option>
                                        <option value="high">High</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    )}

                    {step === 7 && (
                        <div className="space-y-6">
                            <h2 className="text-xl font-semibold text-qt-gold">
                                Step 7 — Compliance Declarations
                            </h2>

                            <div className="space-y-4">
                                <div>
                                    <label className="mb-2 block text-xs font-bold uppercase tracking-widest text-neutral-400">
                                        Source of Funds
                                    </label>
                                    <input
                                        required
                                        className="h-12 w-full rounded-sm border border-white/5 bg-qt-matte px-4 outline-none focus:border-qt-gold"
                                        value={compliance.sourceOfFunds}
                                        onChange={(e) =>
                                            setCompliance({ ...compliance, sourceOfFunds: e.target.value })
                                        }
                                    />
                                </div>

                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <div>
                                        <label className="mb-2 block text-xs font-bold uppercase tracking-widest text-neutral-400">
                                            Politically Exposed Person (PEP)
                                        </label>
                                        <select
                                            required
                                            className="h-12 w-full rounded-sm border border-white/5 bg-qt-matte px-4 outline-none focus:border-qt-gold"
                                            value={compliance.pepStatus}
                                            onChange={(e) =>
                                                setCompliance({
                                                    ...compliance,
                                                    pepStatus: e.target.value as Compliance["pepStatus"],
                                                })
                                            }
                                        >
                                            <option value="" disabled>Select</option>
                                            <option value="no">No</option>
                                            <option value="yes">Yes</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-xs font-bold uppercase tracking-widest text-neutral-400">
                                            HAVE YOU EVER BEEN INVOLVED IN ANY ILLEgal activity ?
                                        </label>
                                        <select
                                            required
                                            className="h-12 w-full rounded-sm border border-white/5 bg-qt-matte px-4 outline-none focus:border-qt-gold"
                                            value={compliance.illegalActivity}
                                            onChange={(e) =>
                                                setCompliance({
                                                    ...compliance,
                                                    illegalActivity: e.target.value as Compliance["illegalActivity"],
                                                })
                                            }
                                        >
                                            <option value="" disabled>Select</option>
                                            <option value="no">Yes</option>
                                            <option value="yes">No</option>
                                        </select>
                                    </div>
                                </div>

                                <label className="flex items-start gap-3 text-sm text-neutral-300">
                                    <input
                                        type="checkbox"
                                        checked={compliance.riskDisclosureAccepted}
                                        onChange={(e) =>
                                            setCompliance({
                                                ...compliance,
                                                riskDisclosureAccepted: e.target.checked,
                                            })
                                        }
                                        className="mt-1"
                                    />
                                    <span>
                                        I understand that all investments carry risk, and that suitability and compliance reviews are required
                                        before account approval.
                                    </span>
                                </label>
                            </div>
                        </div>
                    )}

                    {step === 8 && (
                        <div className="space-y-6">
                            <h2 className="text-xl font-semibold text-qt-gold">
                                Step 8 — Review & Submit
                            </h2>

                            <div className="space-y-4 rounded-lg border border-white/10 bg-white/5 p-6">
                                <div>
                                    <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                                        Identity Verification
                                    </p>
                                    <p className="text-sm text-neutral-300">
                                        {personal.dateOfBirth} · {personal.city}, {personal.country}
                                    </p>
                                    <p className="text-sm text-neutral-400">
                                        {personal.residentialAddress}
                                    </p>
                                    <p className="text-sm text-neutral-400">
                                        {personal.occupation}
                                        {personal.employer ? ` · ${personal.employer}` : ""}
                                    </p>
                                </div>

                                <div>
                                    <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                                        Investor Suitability
                                    </p>
                                    <p className="text-sm text-neutral-300">
                                        {formatChoice(investor.investmentObjective)} · {formatChoice(investor.investmentExperience)} · {investor.investmentRange}
                                    </p>
                                    <p className="text-sm text-neutral-400">
                                        {formatChoice(investor.liquidityNeeds)} · {formatChoice(investor.riskTolerance)}
                                    </p>
                                </div>

                                <div>
                                    <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                                        Documents
                                    </p>
                                    <p className="text-sm text-neutral-400">
                                        {files.frontId ? "ID Front ✓" : "ID Front ✕"} ·{" "}
                                        {files.backId ? "ID Back ✓" : "ID Back ✕"} ·{" "}
                                        {files.selfie ? "Selfie ✓" : "Selfie ✕"} ·{" "}
                                        {files.proofOfAddress ? "Proof of Address ✓" : "Proof of Address ✕"}
                                    </p>
                                </div>

                                <div>
                                    <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-neutral-500">
                                        Compliance
                                    </p>
                                    <p className="text-sm text-neutral-400">
                                        Source of funds provided · PEP: {formatChoice(compliance.pepStatus)} ·
                                        Activity declaration completed
                                    </p>
                                </div>
                            </div>

                            <button
                                onClick={submit}
                                disabled={isSubmitting}
                                className="btn-primary w-full"
                            >
                                {isSubmitting ? "Submitting..." : "Submit for Verification"}
                            </button>
                        </div>
                    )}

                    <div className="mt-10 flex justify-between border-t border-white/10 pt-6">
                        <button
                            type="button"
                            onClick={back}
                            disabled={step === 3 || isSubmitting}
                            className="btn-secondary"
                        >
                            Back
                        </button>

                        {step < 8 ? (
                            <button
                                type="button"
                                onClick={next}
                                disabled={isSubmitting}
                                className="btn-secondary"
                            >
                                Continue
                            </button>
                        ) : (
                            <div />
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}