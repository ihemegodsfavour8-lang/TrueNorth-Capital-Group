"use client";

import { useEffect, useMemo, useRef, useState } from "react";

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
    const [formError, setFormError] = useState("");

    const guestId = useMemo(() => getGuestId(), []);
    const scrollRef = useRef<HTMLDivElement | null>(null);
    const hasLoadedOnceRef = useRef(false);

    const chatStarted = Boolean(refId);
    const identityLocked = chatStarted && conversationStatus !== "closed";

    const resetChatState = () => {
        setRefId("");
        setMessages([]);
        setConversationStatus("idle");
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
                throw new Error(data?.message || "Failed to send message");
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
        } finally {
            setIsSending(false);
        }
    };

    const emailHasError = formError.toLowerCase().includes("email");

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-label="Open live chat"
                className={`fixed bottom-6 right-6 z-[120] flex h-14 w-14 items-center justify-center rounded-full bg-qt-gold text-black shadow-[0_0_40px_rgba(255,215,64,0.35)] transition-all duration-300 hover:-translate-y-1 hover:bg-qt-goldBright sm:bottom-8 sm:right-8 ${
                    showLauncher || open
                        ? "pointer-events-auto translate-y-0 opacity-100"
                        : "pointer-events-none translate-y-4 opacity-0"
                }`}
            >
                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z" />
                    <path d="M7 9h10v2H7zM7 12h7v2H7z" />
                </svg>
            </button>

            {open ? (
                <div className="fixed bottom-24 right-4 z-[120] w-[92vw] max-w-[380px] overflow-hidden rounded-2xl border border-white/10 bg-[#0B132A]/95 shadow-2xl backdrop-blur-xl sm:right-8">
                    <div className="border-b border-white/10 px-4 py-4">
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <div className="text-sm font-bold uppercase tracking-[0.18em] text-qt-gold">
                                    Client Support Desk
                                </div>
                                <div className="mt-1 text-sm text-neutral-400">
                                    A portfolio specialist will assist you shortly.
                                </div>
                                <div className="mt-1 text-xs text-neutral-500">
                                    Secure client communication
                                </div>
                            </div>
                            {refId ? (
                                <div className="text-[10px] font-mono text-neutral-500">{refId}</div>
                            ) : null}
                        </div>
                    </div>

                    <div className="space-y-3 border-b border-white/10 px-4 py-4">
                        <input
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Your name"
                            disabled={identityLocked}
                            className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-qt-gold disabled:cursor-not-allowed disabled:opacity-70"
                        />
                        <input
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Your email"
                            type="email"
                            inputMode="email"
                            autoComplete="email"
                            disabled={identityLocked}
                            className={`w-full rounded-lg border bg-white/5 px-3 py-2 text-sm text-white outline-none disabled:cursor-not-allowed disabled:opacity-70 ${
                                emailHasError
                                    ? "border-red-500 focus:border-red-500"
                                    : "border-white/10 focus:border-qt-gold"
                            }`}
                        />
                        {formError ? (
                            <div className="text-xs text-red-400">{formError}</div>
                        ) : null}
                    </div>

                    <div ref={scrollRef} className="h-[320px] overflow-y-auto px-4 py-4">
                        {isLoading && messages.length === 0 ? (
                            <div className="text-sm text-neutral-500">Loading conversation…</div>
                        ) : messages.length === 0 ? (
                            <div className="text-sm text-neutral-500">
                                Enter your name and email to begin. A portfolio specialist will review your request.
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {messages.map((msg, index) => {
                                    const isUser = msg.senderType === "user";
                                    const isSystem = msg.senderType === "system";

                                    return (
                                        <div
                                            key={`${msg._id || index}`}
                                            className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                                                isSystem
                                                    ? "mx-auto bg-white/5 text-neutral-400"
                                                    : isUser
                                                    ? "ml-auto bg-qt-gold text-black"
                                                    : "mr-auto bg-white/10 text-white"
                                            }`}
                                        >
                                            {!isUser && !isSystem && msg.senderName ? (
                                                <div className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-qt-gold">
                                                    {msg.senderName}
                                                </div>
                                            ) : null}
                                            <div>{msg.body}</div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    <div className="border-t border-white/10 px-4 py-4">
                        <div className="flex items-end gap-2">
                            <textarea
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                rows={2}
                                placeholder="Describe your request or portfolio inquiry..."
                                className="min-h-[52px] flex-1 resize-none rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-sm text-white outline-none focus:border-qt-gold"
                            />
                            <button
                                type="button"
                                onClick={() => void sendMessage()}
                                disabled={isSending || !input.trim()}
                                className="rounded-xl bg-qt-gold px-4 py-3 text-sm font-bold text-black transition hover:bg-qt-goldBright disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {isSending ? "..." : "Send"}
                            </button>
                        </div>
                    </div>
                </div>
            ) : null}
        </>
    );
}