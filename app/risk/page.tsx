import LegalPageLayout from "../legal/LegalPageLayout";

export default function RiskPage() {
    return (
        <LegalPageLayout
            eyebrow="Risk Disclosure"
            title="Important considerations regarding investment risk and account activity"
            intro="All investing involves risk. Investors should carefully consider their objectives, time horizon, liquidity needs, and tolerance for risk before making any investment decision."
            sections={[
                {
                    heading: "General Investment Risk",
                    body: [
                        "Investment values may fluctuate, and capital can be lost. Market conditions, economic events, issuer-specific developments, liquidity constraints, and broader financial factors can affect performance.",
                        "Past performance, historical simulations, or platform visuals do not guarantee future outcomes.",
                    ],
                },
                {
                    heading: "Suitability and Judgment",
                    body: [
                        "Not every opportunity or strategy is suitable for every investor. Individuals should evaluate whether a given investment approach aligns with their own financial circumstances and objectives.",
                        "Nothing on this platform should be interpreted as a guarantee of returns or the elimination of investment risk.",
                    ],
                },
                {
                    heading: "Operational and Liquidity Considerations",
                    body: [
                        "Certain account actions, approvals, funding timelines, or withdrawal workflows may be subject to operational review, processing requirements, or administrative conditions.",
                        "Investors should consider liquidity expectations and the timing of account-related requests as part of their broader planning.",
                    ],
                },
                {
                    heading: "Informational Nature of Content",
                    body: [
                        "Content displayed on the platform is intended to support account visibility and general information. It should not be treated as legal, tax, or personal financial advice unless explicitly stated otherwise.",
                    ],
                },
            ]}
        />
    );
}