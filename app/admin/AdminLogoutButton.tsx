"use client";

import { useState } from "react";
import { Icons } from "@/components/ui/icons";
import { logoutUser } from "@/lib/client/logout";

export function AdminLogoutButton() {
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    const handleLogout = async () => {
        if (isLoggingOut) return;
        setIsLoggingOut(true);
        await logoutUser("/admin/login");
    };

    return (
        <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="btn-danger"
        >
            <Icons.logout className="h-4 w-4" />
            {isLoggingOut ? "Logging out..." : "Logout"}
        </button>
    );
}
