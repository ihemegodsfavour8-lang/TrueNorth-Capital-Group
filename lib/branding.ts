export const APP_NAME = "TrueNorth Capital Group";
export const APP_TAGLINE = "Structured Growth. Trusted Globally.";
export const APP_PLATFORM_SUBTITLE = "Private Investing. Strategic Growth.";

export const BROWSER_TITLES = {
    login: `${APP_NAME} — Client Login`,
    dashboard: `${APP_NAME} — Dashboard`,
    admin: `${APP_NAME} — Admin`,
} as const;

export const EMAIL_BRANDING = {
    fromName: APP_NAME,
    headerTitle: APP_NAME,
    headerSubtitle: APP_PLATFORM_SUBTITLE,
    footerLineOne: `© ${APP_NAME}`,
    footerLineTwo: "All rights reserved",
} as const;

export const STORAGE_KEYS = {
    onboardingCredentials: "tncg:onboardingCredentials",
} as const;
