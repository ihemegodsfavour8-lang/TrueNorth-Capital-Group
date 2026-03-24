import { redirect } from "next/navigation";

export default async function DepositPage() {
    redirect("/dashboard/capital");
}
