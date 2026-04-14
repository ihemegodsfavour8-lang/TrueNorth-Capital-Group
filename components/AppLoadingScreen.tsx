import { Icons } from "@/components/ui/icons";

type AppLoadingScreenProps = {
    label: string;
};

export default function AppLoadingScreen({ label }: AppLoadingScreenProps) {
    return (
        <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-qt-bg via-qt-matte to-qt-darker">
            <div
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-[0.07] motion-reduce:opacity-0 [background-image:linear-gradient(to_right,rgba(255,255,255,0.09)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.09)_1px,transparent_1px)] [background-size:56px_56px]"
            />
            <div
                aria-hidden
                className="pointer-events-none absolute -left-32 top-0 h-72 w-72 rounded-full bg-qt-gold/25 blur-[100px] motion-reduce:animate-none animate-[pulse_5s_ease-in-out_infinite]"
            />
            <div
                aria-hidden
                className="pointer-events-none absolute -right-40 bottom-0 h-80 w-80 rounded-full bg-white/10 blur-[120px] motion-reduce:animate-none animate-[pulse_6.5s_ease-in-out_infinite_reverse]"
            />

            <div className="relative flex min-h-screen flex-col items-center justify-center gap-6 px-6">
                <div className="relative flex flex-col items-center gap-5">
                    <div className="relative">
                        <div
                            aria-hidden
                            className="absolute inset-[-8px] rounded-full border border-qt-gold/30 motion-reduce:hidden animate-[spin_2.4s_linear_infinite]"
                        />
                        <div
                            aria-hidden
                            className="absolute inset-[-5px] rounded-full border border-t-qt-gold border-r-transparent border-b-transparent border-l-transparent motion-reduce:hidden animate-[spin_1.1s_linear_infinite]"
                        />
                        <div className="flex h-16 w-16 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] shadow-[0_0_44px_-14px_rgba(255,209,102,0.4)]">
                            <Icons.logo className="h-9 w-auto text-qt-gold motion-safe:animate-[pulse_2.4s_ease-in-out_infinite]" />
                        </div>
                    </div>

                    <div className="text-center">
                        <p className="text-xs font-semibold tracking-[0.12em] text-white/95">{label}</p>
                        <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.22em] text-neutral-500">
                            Please wait
                        </p>
                    </div>

                    <div className="app-loading-bar relative h-1 w-44 overflow-hidden rounded-full bg-white/10" aria-hidden>
                        <div className="app-loading-bar-inner absolute inset-y-0 left-0 w-2/5 rounded-full bg-gradient-to-r from-qt-gold/30 via-qt-gold to-qt-gold/30 shadow-[0_0_12px_rgba(255,209,102,0.5)] motion-reduce:translate-x-[30%]" />
                    </div>
                </div>
            </div>
        </div>
    );
}
