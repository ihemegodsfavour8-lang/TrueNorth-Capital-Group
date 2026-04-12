import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import dbConnect from "@/lib/mongodb";
import Conversation from "@/models/Conversation";
import ChatMessage from "@/models/ChatMessage";
import { sendTelegramMessage, buildChatButtons } from "@/lib/telegram";

function makeRefId() {
    return `CHAT-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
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
        const name = String(body?.name || "Guest").trim();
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
            conversation = await Conversation.create({
                refId: makeRefId(),
                guestId,
                name: name || "Guest",
                email,
                status: "open",
                lastMessageAt: new Date(),
            });
        } else {
            if (conversation.status === "closed") {
                conversation.status = "open";
                conversation.assignedToTelegramId = null;
                conversation.assignedToName = null;
            }

            conversation.name = name || conversation.name || "Guest";
            conversation.email = email || conversation.email || "";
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
                ].join("\n")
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