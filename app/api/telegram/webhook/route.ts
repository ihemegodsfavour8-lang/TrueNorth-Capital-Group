import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Conversation from "@/models/Conversation";
import ChatMessage from "@/models/ChatMessage";

const TELEGRAM_BOT_TOKEN_2 = process.env.TELEGRAM_BOT_TOKEN_2!;

async function telegram(method: string, body: Record<string, unknown>) {
    const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN_2}/${method}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
    });

    return res.json().catch(() => null);
}

function extractRefId(data: string) {
    const parts = data.split("_");
    return parts.slice(1).join("_");
}

export async function POST(req: NextRequest) {
    try {
        const update = await req.json();

        await dbConnect();

        if (update.callback_query) {
            const callback = update.callback_query;
            const data = String(callback.data || "");
            const telegramUserId = String(callback.from?.id || "");
            const telegramName =
                [callback.from?.first_name, callback.from?.last_name].filter(Boolean).join(" ") ||
                callback.from?.username ||
                "Support Staff";

            if (data.startsWith("accept_")) {
                const refId = extractRefId(data);
                const conversation = await Conversation.findOne({ refId });

                if (!conversation) {
                    await telegram("answerCallbackQuery", {
                        callback_query_id: callback.id,
                        text: "Chat not found.",
                        show_alert: true,
                    });
                    return NextResponse.json({ ok: true });
                }

                if (conversation.status === "closed") {
                    await telegram("answerCallbackQuery", {
                        callback_query_id: callback.id,
                        text: "This chat is already closed.",
                        show_alert: true,
                    });
                    return NextResponse.json({ ok: true });
                }

                if (
                    conversation.assignedToTelegramId &&
                    conversation.assignedToTelegramId !== telegramUserId
                ) {
                    await telegram("answerCallbackQuery", {
                        callback_query_id: callback.id,
                        text: `Already assigned to ${conversation.assignedToName || "another staff member"}.`,
                        show_alert: true,
                    });
                    return NextResponse.json({ ok: true });
                }

                conversation.status = "assigned";
                conversation.assignedToTelegramId = telegramUserId;
                conversation.assignedToName = telegramName;
                await conversation.save();

                await ChatMessage.create({
                    conversationId: conversation._id,
                    senderType: "system",
                    senderName: "System",
                    body: `Chat accepted by ${telegramName}.`,
                });

                const originalText = String(callback.message?.text || "");
                const newText = `${originalText}\n\n✅ Assigned to: ${telegramName}`;

                await telegram("editMessageText", {
                    chat_id: callback.message.chat.id,
                    message_id: callback.message.message_id,
                    text: newText,
                    reply_markup: {
                        inline_keyboard: [
                            [
                                {
                                    text: "❌ Close",
                                    callback_data: `close_${refId}`,
                                },
                            ],
                        ],
                    },
                });

                await telegram("answerCallbackQuery", {
                    callback_query_id: callback.id,
                    text: "Chat accepted.",
                });

                return NextResponse.json({ ok: true });
            }

            if (data.startsWith("close_")) {
                const refId = extractRefId(data);
                const conversation = await Conversation.findOne({ refId });

                if (!conversation) {
                    await telegram("answerCallbackQuery", {
                        callback_query_id: callback.id,
                        text: "Chat not found.",
                        show_alert: true,
                    });
                    return NextResponse.json({ ok: true });
                }

                if (
                    conversation.assignedToTelegramId &&
                    conversation.assignedToTelegramId !== telegramUserId
                ) {
                    await telegram("answerCallbackQuery", {
                        callback_query_id: callback.id,
                        text: `This chat is assigned to ${conversation.assignedToName || "another staff member"}.`,
                        show_alert: true,
                    });
                    return NextResponse.json({ ok: true });
                }

                conversation.status = "closed";
                await conversation.save();

                await ChatMessage.create({
                    conversationId: conversation._id,
                    senderType: "system",
                    senderName: "System",
                    body: `Chat closed by ${telegramName}.`,
                });

                const originalText = String(callback.message?.text || "");
                const closedText = `${originalText}\n\n🔒 Closed by: ${telegramName}`;

                await telegram("editMessageText", {
                    chat_id: callback.message.chat.id,
                    message_id: callback.message.message_id,
                    text: closedText,
                });

                await telegram("answerCallbackQuery", {
                    callback_query_id: callback.id,
                    text: "Chat closed.",
                });

                return NextResponse.json({ ok: true });
            }
        }

        if (update.message?.reply_to_message?.text && update.message?.text) {
            const replyText = String(update.message.text || "").trim();
            const originalText = String(update.message.reply_to_message.text || "");
            const telegramUserId = String(update.message.from?.id || "");
            const telegramName =
                [update.message.from?.first_name, update.message.from?.last_name].filter(Boolean).join(" ") ||
                update.message.from?.username ||
                "Support Staff";

            const refMatch = originalText.match(/Ref:\s*(CHAT-[A-Z0-9-]+)/i);
            const refId = refMatch?.[1];

            if (!refId) {
                return NextResponse.json({ ok: true });
            }

            const conversation = await Conversation.findOne({ refId });
            if (!conversation) {
                return NextResponse.json({ ok: true });
            }

            if (conversation.status === "closed") {
                await telegram("sendMessage", {
                    chat_id: update.message.chat.id,
                    text: `Chat ${refId} is already closed.`,
                });
                return NextResponse.json({ ok: true });
            }

            if (
                conversation.assignedToTelegramId &&
                conversation.assignedToTelegramId !== telegramUserId
            ) {
                await telegram("sendMessage", {
                    chat_id: update.message.chat.id,
                    text: `Chat ${refId} is assigned to ${conversation.assignedToName || "another staff member"}.`,
                });
                return NextResponse.json({ ok: true });
            }

            if (!conversation.assignedToTelegramId) {
                conversation.status = "assigned";
                conversation.assignedToTelegramId = telegramUserId;
                conversation.assignedToName = telegramName;
            }

            conversation.lastMessageAt = new Date();
            await conversation.save();

            await ChatMessage.create({
                conversationId: conversation._id,
                senderType: "staff",
                senderName: telegramName,
                body: replyText,
            });

            await telegram("sendMessage", {
                chat_id: update.message.chat.id,
                text: `Reply sent to ${refId}.`,
            });

            return NextResponse.json({ ok: true });
        }

        return NextResponse.json({ ok: true });
    } catch (error) {
        console.error("Telegram webhook error:", error);
        return NextResponse.json({ ok: false }, { status: 500 });
    }
}