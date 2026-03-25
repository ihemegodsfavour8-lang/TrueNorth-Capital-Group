import { Icons } from "@/components/ui/icons";

export default function AdminLoading() {
    return (
        <div className="min-h-screen bg-gradient-to-b from-qt-bg via-qt-matte to-qt-darker flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
                <div className="w-10 h-10 border-2 border-qt-gold/40 border-t-qt-gold rounded-full animate-spin" />
                <Icons.logo className="h-10 w-auto text-qt-gold" />
                <p className="text-xs uppercase tracking-widest text-neutral-400 font-bold">Loading admin workspace...</p>
            </div>
        </div>
    );
}

