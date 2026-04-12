import AboutContentPage from "../AboutContentPage";

export default function SecureAccessPage() {
    return (
        <AboutContentPage
            eyebrow="Secure access"
            title="A protected environment for sensitive account activity"
            intro="TrueNorth Capital Group is built with security as a core principle of the client experience."
            body={[
                "Account access, verification flows, and sensitive actions are designed to support a more secure environment for investors managing capital online.",
                "We understand that trust depends not only on performance, but also on the confidence that account information is handled with care. For that reason, our platform experience is structured to protect access and support secure workflows.",
                "Every element is intended to provide clients with a private digital environment aligned with professional standards, while preserving a clean and efficient user experience.",
            ]}
        />
    );
}