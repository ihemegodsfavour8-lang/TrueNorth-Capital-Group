"use client";

import { useEffect, useRef, useState } from "react";

type UseLiveDataOptions<T> = {
    url: string;
    intervalMs?: number;
    enabled?: boolean;
    initialData?: T | null;
};

export function useLiveData<T>({
    url,
    intervalMs = 2500,
    enabled = true,
    initialData = null,
}: UseLiveDataOptions<T>) {
    const [data, setData] = useState<T | null>(initialData);
    const [isLoading, setIsLoading] = useState(initialData == null);
    const [error, setError] = useState("");

    const isMountedRef = useRef(true);
    const isFetchingRef = useRef(false);

    useEffect(() => {
        isMountedRef.current = true;
        return () => {
            isMountedRef.current = false;
        };
    }, []);

    useEffect(() => {
        if (!enabled || !url) return;

        let timer: ReturnType<typeof setTimeout> | null = null;

        const fetchData = async () => {
            if (isFetchingRef.current) return;
            isFetchingRef.current = true;

            try {
                const res = await fetch(url, { cache: "no-store" });
                const json = await res.json().catch(() => null);

                if (!res.ok) {
                    throw new Error(json?.message || "Failed to fetch live data.");
                }

                if (isMountedRef.current) {
                    setData(json);
                    setError("");
                }
            } catch (err) {
                if (isMountedRef.current) {
                    setError(err instanceof Error ? err.message : "Failed to fetch live data.");
                }
            } finally {
                if (isMountedRef.current) {
                    setIsLoading(false);
                }
                isFetchingRef.current = false;

                timer = setTimeout(fetchData, intervalMs);
            }
        };

        fetchData();

        return () => {
            if (timer) clearTimeout(timer);
        };
    }, [url, intervalMs, enabled]);

    return { data, setData, isLoading, error };
}