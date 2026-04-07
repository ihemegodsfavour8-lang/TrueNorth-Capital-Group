"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { DEFAULT_REFRESH_INTERVAL_MS } from "@/lib/refresh";

type AutoRefreshProps = {
    everyMs?: number;
};

export function AutoRefresh({ everyMs = DEFAULT_REFRESH_INTERVAL_MS }: AutoRefreshProps) {
    const router = useRouter();

    useEffect(() => {
        const timer = setInterval(() => {
            router.refresh();
        }, everyMs);
        return () => clearInterval(timer);
    }, [everyMs, router]);

    return null;
}
