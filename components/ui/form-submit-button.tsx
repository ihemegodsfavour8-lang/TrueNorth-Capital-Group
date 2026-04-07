"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useFormStatus } from "react-dom";
import { cn } from "@/lib/utils";

type FormSubmitButtonProps = {
    label: string;
    pendingLabel?: string;
    className: string;
};

export function FormSubmitButton({ label, pendingLabel, className }: FormSubmitButtonProps) {
    const { pending } = useFormStatus();
    const router = useRouter();
    const wasPending = useRef(false);

    useEffect(() => {
        if (wasPending.current && !pending) {
            router.refresh();
        }
        wasPending.current = pending;
    }, [pending, router]);

    return (
        <button type="submit" disabled={pending} className={cn("btn-base", className, "disabled:cursor-not-allowed")}>
            {pending ? (
                <span className="inline-flex items-center gap-2">
                    <span className="inline-block w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    {pendingLabel || "Processing..."}
                </span>
            ) : (
                label
            )}
        </button>
    );
}
