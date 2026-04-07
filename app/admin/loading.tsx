import { Icons } from "@/components/ui/icons";
import { APP_NAME } from "@/lib/branding";

export default function AdminLoading() {
    return (
        <div className="min-h-screen bg-gradient-to-b from-qt-bg via-qt-matte to-qt-darker flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
                <div className="w-10 h-10 border-2 border-qt-gold/40 border-t-qt-gold rounded-full animate-spin" />
                <Icons.logo className="h-10 w-auto text-qt-gold" />
                <p className="text-xs tracking-[0.08em] text-white font-semibold">{APP_NAME}</p>
                <p className="text-[10px] uppercase tracking-[0.18em] text-neutral-400 font-bold">
                    Loading admin workspace...
                </p>
            </div>
        </div>
    );
}
