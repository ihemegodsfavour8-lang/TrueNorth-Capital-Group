import { revalidatePath } from "next/cache";

const FINANCIAL_PATHS = [
    "/admin",
    "/admin/users",
    "/admin/deposits",
    "/admin/withdrawals",
    "/admin/transactions",
    "/admin/portfolio",
    "/dashboard",
    "/dashboard/capital",
    "/dashboard/deposit",
    "/dashboard/performance",
    "/dashboard/portfolio",
    "/dashboard/transactions",
    "/dashboard/withdrawal",
];

export function revalidateFinancialPaths(extraPaths: string[] = []) {
    for (const path of new Set([...FINANCIAL_PATHS, ...extraPaths])) {
        revalidatePath(path);
    }
}
