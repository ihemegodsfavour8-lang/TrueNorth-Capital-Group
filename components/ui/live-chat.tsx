"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Headphones, Loader2, MessageCircle, Send, Sparkles, X } from "lucide-react";

type ChatMessage = {
    _id?: string;
    senderType: "user" | "staff" | "system";
    senderName?: string;
    body: string;
    createdAt?: string;
};

type ConversationResponse = {
    conversation?: {
        refId: string;
        status: "open" | "assigned" | "closed";
        assignedToName?: string | null;
        name?: string;
        email?: string;
    } | null;
    messages?: ChatMessage[];
};

function isValidEmail(email: string) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function getGuestId() {
    if (typeof window === "undefined") return "";
    const key = "tncg_guest_chat_id";
    let value = window.localStorage.getItem(key);
    if (!value) {
        value = `guest_${crypto.randomUUID()}`;
        window.localStorage.setItem(key, value);
    }
    return value;
}

function getSavedRefId() {
    if (typeof window === "undefined") return "";
    return window.localStorage.getItem("tncg_chat_ref_id") || "";
}

function saveRefId(refId: string) {
    if (typeof window === "undefined") return;
    window.localStorage.setItem("tncg_chat_ref_id", refId);
}

function clearSavedRefId() {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem("tncg_chat_ref_id");
}

function formatMessageTime(iso?: string) {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}

export default function LiveChat() {
    const [open, setOpen] = useState(false);
    const [showLauncher, setShowLauncher] = useState(false);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [input, setInput] = useState("");
    const [refId, setRefId] = useState("");
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [isSending, setIsSending] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [conversationStatus, setConversationStatus] = useState<"open" | "assigned" | "closed" | "idle">("idle");
    const [assignedToName, setAssignedToName] = useState<string | null>(null);
    const [formError, setFormError] = useState("");
    const [sendError, setSendError] = useState("");

    const guestId = useMemo(() => getGuestId(), []);
    const scrollRef = useRef<HTMLDivElement | null>(null);
    const inputRef = useRef<HTMLTextAreaElement | null>(null);
    const hasLoadedOnceRef = useRef(false);

    const chatStarted = Boolean(refId);
    const identityLocked = chatStarted && conversationStatus !== "closed";

    const resetChatState = () => {
        setRefId("");
        setMessages([]);
        setConversationStatus("idle");
        setAssignedToName(null);
        setInput("");
        clearSavedRefId();
        hasLoadedOnceRef.current = false;
    };

    const loadMessages = async (
        currentRefId: string,
        options?: { silent?: boolean }
    ) => {
        if (!currentRefId) return;

        const silent = options?.silent ?? false;

        if (!silent && !hasLoadedOnceRef.current) {
            setIsLoading(true);
        }

        try {
            const res = await fetch(
                `/api/chat/messages?refId=${encodeURIComponent(currentRefId)}`,
                { cache: "no-store" }
            );

            const data: ConversationResponse | null = await res.json().catch(() => null);

            if (res.ok && data) {
                const conversation = data.conversation || null;
                const nextMessages = Array.isArray(data.messages) ? data.messages : [];

                if (!conversation || conversation.status === "closed") {
                    resetChatState();
                    return;
                }

                setConversationStatus(conversation.status || "open");
                setAssignedToName(conversation.assignedToName ?? null);

                if (conversation.name) setName(conversation.name);
                if (conversation.email) setEmail(conversation.email);

                setMessages((prev) => {
                    const prevString = JSON.stringify(prev);
                    const nextString = JSON.stringify(nextMessages);
                    return prevString === nextString ? prev : nextMessages;
                });
            }
        } catch (error) {
            console.error("Failed to load chat messages:", error);
        } finally {
            hasLoadedOnceRef.current = true;

            if (!silent) {
                setIsLoading(false);
            }
        }
    };

    useEffect(() => {
        const onScroll = () => {
            setShowLauncher(window.scrollY > 420);
        };

        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });

        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    useEffect(() => {
        const existingRefId = getSavedRefId();
        if (existingRefId) {
            setRefId(existingRefId);
            void loadMessages(existingRefId);
        }
    }, []);

    useEffect(() => {
        if (!open || !refId) return;

        const timer = setInterval(() => {
            void loadMessages(refId, { silent: true });
        }, 3000);

        return () => clearInterval(timer);
    }, [open, refId]);

    useEffect(() => {
        if (!scrollRef.current) return;
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }, [messages, open]);

    useEffect(() => {
        if (!open) return;
        const t = window.setTimeout(() => inputRef.current?.focus(), 180);
        return () => window.clearTimeout(t);
    }, [open]);

    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") setOpen(false);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open]);

    const sendMessage = async () => {
        if (!input.trim()) return;

        if (!refId) {
            if (!name.trim()) {
                setFormError("Please enter your name before starting chat.");
                return;
            }

            if (!email.trim()) {
                setFormError("Please enter your email before starting chat.");
                return;
            }

            if (!isValidEmail(email)) {
                setFormError("Please enter a valid email address.");
                return;
            }
        }

        setFormError("");
        setSendError("");
        setIsSending(true);

        try {
            const res = await fetch("/api/chat/messages", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    refId,
                    guestId,
                    name: name.trim(),
                    email: email.trim(),
                    message: input.trim(),
                }),
            });

            const data = await res.json().catch(() => null);

            if (!res.ok) {
                throw new Error(
                    typeof data?.message === "string" ? data.message : "Failed to send message"
                );
            }

            const nextRefId = data?.conversation?.refId;
            if (nextRefId) {
                setRefId(nextRefId);
                setConversationStatus(data?.conversation?.status || "open");
                saveRefId(nextRefId);
                await loadMessages(nextRefId, { silent: true });
            }

            setInput("");
        } catch (error) {
            console.error(error);
            setSendError(
                error instanceof Error ? error.message : "Something went wrong. Please try again."
            );
        } finally {
            setIsSending(false);
        }
    };

    const emailHasError = formError.toLowerCase().includes("email");

    const onTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            void sendMessage();
        }
    };

    const statusLabel =
        conversationStatus === "assigned" && assignedToName
            ? `With ${assignedToName}`
            : conversationStatus === "assigned"
              ? "Specialist connected"
              : "We’re online";

    return (
        <>
            {open ? (
                <button
                    type="button"
                    aria-label="Close chat backdrop"
                    className="fixed inset-0 z-[119] animate-in fade-in duration-200 bg-[#030712]/55 backdrop-blur-[2px] motion-reduce:animate-none"
                    onClick={() => setOpen(false)}
                />
            ) : null}

            <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-label={open ? "Close live chat" : "Open live chat"}
                aria-expanded={open}
                className={`fixed bottom-6 right-6 z-[121] flex h-14 w-14 items-center justify-center rounded-full bg-qt-gold text-black shadow-[0_0_44px_rgba(255,209,102,0.42)] transition-all duration-300 ease-out hover:-translate-y-1 hover:bg-qt-goldBright hover:shadow-[0_12px_40px_-8px_rgba(255,209,102,0.55)] active:translate-y-0 active:scale-[0.97] motion-reduce:transition-none sm:bottom-8 sm:right-8 ${
                    showLauncher || open
                        ? "pointer-events-auto translate-y-0 opacity-100"
                        : "pointer-events-none translate-y-4 opacity-0"
                }`}
            >
                {!open && showLauncher ? (
                    <span
                        aria-hidden
                        className="pointer-events-none absolute inset-[-5px] rounded-full border-2 border-qt-gold/45 opacity-70 motion-reduce:hidden animate-[pulse_2.6s_cubic-bezier(0.4,0,0.6,1)_infinite]"
                    />
                ) : null}
                {open ? (
                    <X className="h-6 w-6" strokeWidth={2.25} />
                ) : (
                    <MessageCircle className="h-6 w-6" strokeWidth={2} />
                )}
            </button>

            {open ? (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label="Live chat"
                    className="fixed bottom-24 right-4 z-[120] flex max-h-[min(92vh,640px)] w-[92vw] max-w-[400px] origin-bottom-right flex-col overflow-hidden rounded-2xl border border-white/12 bg-[#070d1f]/96 shadow-[0_28px_80px_-24px_rgba(0,0,0,0.85),0_0_0_1px_rgba(255,209,102,0.06)] backdrop-blur-2xl animate-in fade-in zoom-in-[0.98] slide-in-from-bottom-5 duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:duration-0 sm:right-8"
                >
                    <div className="relative overflow-hidden border-b border-white/10 bg-gradient-to-br from-[#0f1a38]/95 via-[#0a1228] to-[#060a16] px-4 py-4">
                        <div
                            aria-hidden
                            className="pointer-events-none absolute -right-8 -top-12 h-32 w-32 rounded-full bg-qt-gold/15 blur-2xl motion-reduce:opacity-40"
                        />
                        <div className="relative flex items-start justify-between gap-3">
                            <div className="flex min-w-0 items-start gap-3">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-qt-gold shadow-inner">
                                    <Headphones className="h-5 w-5" strokeWidth={2} />
                                </div>
                                <div className="min-w-0">
                                    <div className="text-sm font-bold uppercase tracking-[0.16em] text-white">
                                        Client Support
                                    </div>
                                    <div className="mt-1 flex flex-wrap items-center gap-2">
                                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-300/95">
                                            <span className="relative flex h-2 w-2">
                                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-40 motion-reduce:animate-none" />
                                                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                                            </span>
                                            {statusLabel}
                                        </span>
                                    </div>
                                    <p className="mt-2 text-xs leading-relaxed text-neutral-400">
                                        {conversationStatus === "assigned" && assignedToName
                                            ? `You’re chatting with ${assignedToName}.`
                                            : "we typically reply within minutes."}
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                className="shrink-0 rounded-lg border border-white/10 bg-white/5 p-2 text-neutral-400 transition hover:border-white/20 hover:bg-white/10 hover:text-white"
                                aria-label="Close chat"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                    </div>

                    {identityLocked ? (
                        <div className="border-b border-white/10 px-4 py-3">
                            <div className="flex items-center gap-2 rounded-xl border border-white/8 bg-white/[0.04] px-3 py-2.5 text-xs text-neutral-300">
                                <Sparkles className="h-3.5 w-3.5 shrink-0 text-qt-gold" />
                                <span className="truncate">
                                    Chatting as{" "}
                                    <span className="font-semibold text-white">{name || "Guest"}</span>
                                    {email ? (
                                        <>
                                            {" "}
                                            · <span className="text-neutral-500">{email}</span>
                                        </>
                                    ) : null}
                                </span>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-2.5 border-b border-white/10 px-4 py-3">
                            <input
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Your name"
                                disabled={identityLocked}
                                className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-neutral-600 focus:border-qt-gold/80 focus:ring-2 focus:ring-qt-gold/20 disabled:cursor-not-allowed disabled:opacity-70"
                            />
                            <input
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Your email"
                                type="email"
                                inputMode="email"
                                autoComplete="email"
                                disabled={identityLocked}
                                className={`w-full rounded-xl border bg-white/5 px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-neutral-600 focus:ring-2 disabled:cursor-not-allowed disabled:opacity-70 ${
                                    emailHasError
                                        ? "border-red-500/80 focus:border-red-500 focus:ring-red-500/20"
                                        : "border-white/10 focus:border-qt-gold/80 focus:ring-qt-gold/20"
                                }`}
                            />
                            {formError ? (
                                <div className="animate-in fade-in slide-in-from-top-1 text-xs text-red-400 duration-200">
                                    {formError}
                                </div>
                            ) : null}
                        </div>
                    )}

                    <div
                        ref={scrollRef}
                        className="live-chat-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4"
                    >
                        {isLoading && messages.length === 0 ? (
                            <div className="space-y-3 pt-1" aria-busy="true" aria-label="Loading messages">
                                {[0, 1, 2].map((i) => (
                                    <div
                                        key={i}
                                        className="flex animate-pulse gap-2 motion-reduce:animate-none"
                                        style={{ opacity: 1 - i * 0.15 }}
                                    >
                                        <div className="h-9 w-9 shrink-0 rounded-full bg-white/10" />
                                        <div className="flex-1 space-y-2 pt-0.5">
                                            <div className="h-2.5 w-2/3 rounded bg-white/10" />
                                            <div className="h-2 w-full rounded bg-white/[0.07]" />
                                            <div className="h-2 w-4/5 rounded bg-white/[0.07]" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : messages.length === 0 ? (
                            <div className="flex flex-col items-center justify-center gap-4 px-2 py-8 text-center">
                                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-qt-gold/20 bg-qt-gold/10 text-qt-gold">
                                    <MessageCircle className="h-7 w-7" strokeWidth={1.75} />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-white">Start the conversation</p>
                                    <p className="mt-2 text-sm leading-relaxed text-neutral-500">
                                        Add your name and email above, then tell us how we can help with your portfolio
                                        or account.
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {messages.map((msg, index) => {
                                    const isUser = msg.senderType === "user";
                                    const isSystem = msg.senderType === "system";
                                    const time = formatMessageTime(msg.createdAt);

                                    return (
                                        <div
                                            key={`${msg._id || index}`}
                                            className={`flex flex-col gap-1 animate-in fade-in slide-in-from-bottom-1 duration-300 ease-out motion-reduce:animate-none ${
                                                isSystem
                                                    ? "items-center"
                                                    : isUser
                                                      ? "items-end"
                                                      : "items-start"
                                            }`}
                                        >
                                            <div
                                                className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-sm transition ${
                                                    isSystem
                                                        ? "border border-white/8 bg-white/[0.06] text-center text-xs text-neutral-400"
                                                        : isUser
                                                          ? "bg-gradient-to-br from-qt-gold to-[#c6a75e] text-black shadow-[0_8px_24px_-12px_rgba(255,209,102,0.5)]"
                                                          : "border border-white/10 bg-white/[0.08] text-white"
                                                }`}
                                            >
                                                {!isUser && !isSystem && msg.senderName ? (
                                                    <div className="mb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-qt-gold">
                                                        {msg.senderName}
                                                    </div>
                                                ) : null}
                                                <div className="whitespace-pre-wrap break-words">{msg.body}</div>
                                            </div>
                                            {time ? (
                                                <span
                                                    className={`text-[10px] tabular-nums text-neutral-600 ${
                                                        isUser ? "pr-1" : isSystem ? "" : "pl-1"
                                                    }`}
                                                >
                                                    {time}
                                                </span>
                                            ) : null}
                                        </div>
                                    );
                                })}
                                {isSending ? (
                                    <div className="flex justify-end animate-in fade-in duration-200">
                                        <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-neutral-400">
                                            <span className="flex gap-1">
                                                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-neutral-400 motion-reduce:animate-none" />
                                                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-neutral-400 motion-reduce:animate-none [animation-delay:120ms]" />
                                                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-neutral-400 motion-reduce:animate-none [animation-delay:240ms]" />
                                            </span>
                                            Sending…
                                        </div>
                                    </div>
                                ) : null}
                            </div>
                        )}
                    </div>

                    <div className="border-t border-white/10 bg-[#050a18]/80 px-4 py-3">
                        {sendError ? (
                            <div className="mb-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300 animate-in fade-in slide-in-from-bottom-1 duration-200">
                                {sendError}
                            </div>
                        ) : null}
                        <div className="flex items-end gap-2">
                            <textarea
                                ref={inputRef}
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={onTextareaKeyDown}
                                rows={2}
                                placeholder="Message… (Enter to send, Shift+Enter for new line)"
                                disabled={isSending}
                                className="min-h-[52px] flex-1 resize-none rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-sm text-white outline-none transition placeholder:text-neutral-600 focus:border-qt-gold/80 focus:ring-2 focus:ring-qt-gold/15 disabled:opacity-60"
                            />
                            <button
                                type="button"
                                onClick={() => void sendMessage()}
                                disabled={isSending || !input.trim()}
                                className="inline-flex h-[52px] min-w-[52px] shrink-0 items-center justify-center rounded-xl bg-qt-gold px-4 text-black transition hover:bg-qt-goldBright active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:active:scale-100"
                                aria-label="Send message"
                            >
                                {isSending ? (
                                    <Loader2 className="h-5 w-5 animate-spin motion-reduce:animate-none" />
                                ) : (
                                    <Send className="h-5 w-5" strokeWidth={2.25} />
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            ) : null}
        </>
    );
}