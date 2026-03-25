"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

type AutoRefreshProps = {
    everyMs?: number;
};

export function AutoRefresh({ everyMs = 15000 }: AutoRefreshProps) {
    const router = useRouter();

    useEffect(() => {
        const timer = setInterval(() => {
            router.refresh();
        }, everyMs);
        return () => clearInterval(timer);
    }, [everyMs, router]);

    return null;
}

