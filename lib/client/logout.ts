"use client";

import { STORAGE_KEYS } from "@/lib/branding";

export async function logoutUser(redirectTo = "/login") {
    try {
        await fetch("/api/auth/logout", {
            method: "POST",
            cache: "no-store",
        });
    } catch (error) {
        void error;
    }

    try {
        sessionStorage.removeItem(STORAGE_KEYS.onboardingCredentials);
        const legacyKeys: string[] = [];
        for (let i = 0; i < sessionStorage.length; i += 1) {
            const key = sessionStorage.key(i);
            if (key?.endsWith(":onboardingCredentials")) {
                legacyKeys.push(key);
            }
        }
        for (const key of legacyKeys) {
            sessionStorage.removeItem(key);
        }
    } catch (error) {
        void error;
    }

    window.location.assign(redirectTo);
}
