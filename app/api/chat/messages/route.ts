import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import dbConnect from "@/lib/mongodb";
import Conversation from "@/models/Conversation";
import ChatMessage from "@/models/ChatMessage";
import { sendTelegramMessage, buildChatButtons } from "@/lib/telegram";

function makeRefId() {
    return `CHAT-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
}

function isValidEmail(email: string) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export async function GET(req: NextRequest) {
    try {
        const refId = req.nextUrl.searchParams.get("refId");

        if (!refId) {
            return NextResponse.json({ message: "Missing refId" }, { status: 400 });
        }

        await dbConnect();

        const conversation = await Conversation.findOne({ refId }).lean();
        if (!conversation) {
            return NextResponse.json({ conversation: null, messages: [] });
        }

        const messages = await ChatMessage.find({ conversationId: conversation._id })
            .sort({ createdAt: 1 })
            .lean();

        return NextResponse.json({ conversation, messages });
    } catch (error) {
        console.error("GET /api/chat/messages error:", error);
        return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json().catch(() => null);

        const refId = String(body?.refId || "").trim();
        const guestId = String(body?.guestId || "").trim();
        const name = String(body?.name || "").trim();
        const email = String(body?.email || "").trim();
        const message = String(body?.message || "").trim();

        if (!guestId || !message) {
            return NextResponse.json(
                { message: "guestId and message are required" },
                { status: 400 }
            );
        }

        await dbConnect();

        let conversation = refId ? await Conversation.findOne({ refId }) : null;
        const isNewConversation = !conversation;

        if (!conversation) {
            if (!name) {
                return NextResponse.json(
                    { message: "Name is required to start support chat." },
                    { status: 400 }
                );
            }

            if (!email) {
                return NextResponse.json(
                    { message: "Email is required to start support chat." },
                    { status: 400 }
                );
            }

            if (!isValidEmail(email)) {
                return NextResponse.json(
                    { message: "Please enter a valid email address." },
                    { status: 400 }
                );
            }

            conversation = await Conversation.create({
                refId: makeRefId(),
                guestId,
                name,
                email,
                status: "open",
                lastMessageAt: new Date(),
            });
        } else {
            if (conversation.status === "closed") {
                return NextResponse.json(
                    { message: "This conversation is closed. Please start a new chat." },
                    { status: 400 }
                );
            }

            if (name && name !== conversation.name) {
                return NextResponse.json(
                    { message: "Name cannot be changed after chat has started." },
                    { status: 400 }
                );
            }

            if (email && email !== conversation.email) {
                return NextResponse.json(
                    { message: "Email cannot be changed after chat has started." },
                    { status: 400 }
                );
            }

            conversation.lastMessageAt = new Date();
            await conversation.save();
        }

        const chatMessage = await ChatMessage.create({
            conversationId: conversation._id,
            senderType: "user",
            senderName: conversation.name || "Guest",
            body: message,
        });

        if (isNewConversation) {
            await sendTelegramMessage(
                [
                    `🟡 New Support Chat`,
                    ``,
                    `Ref: ${conversation.refId}`,
                    `Name: ${conversation.name || "Guest"}`,
                    `Email: ${conversation.email || "Not provided"}`,
                    ``,
                    `Message:`,
                    `${message}`,
                ].join("\n"),
                buildChatButtons(conversation.refId)
            );
        } else {
            await sendTelegramMessage(
                [
                    `💬 New user message`,
                    `Ref: ${conversation.refId}`,
                    `From: ${conversation.name || "Guest"}`,
                    ``,
                    `Message:`,
                    `${message}`,
                ].join("\n"),
                conversation.assignedToTelegramId
                    ? {
                          inline_keyboard: [
                              [
                                  {
                                      text: "❌ Close",
                                      callback_data: `close_${conversation.refId}`,
                                  },
                              ],
                          ],
                      }
                    : undefined
            );
        }

        return NextResponse.json({
            ok: true,
            conversation: {
                refId: conversation.refId,
                status: conversation.status,
                assignedToName: conversation.assignedToName,
            },
            message: chatMessage,
        });
    } catch (error) {
        console.error("POST /api/chat/messages error:", error);
        return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
}