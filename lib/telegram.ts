const TELEGRAM_BOT_TOKEN_2 = process.env.TELEGRAM_BOT_TOKEN_2!;
const TELEGRAM_SUPPORT_CHAT_ID = process.env.TELEGRAM_SUPPORT_CHAT_ID!;

const TELEGRAM_API = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN_2}`;

export async function sendTelegramMessage(text: string, buttons?: any) {
    const res = await fetch(`${TELEGRAM_API}/sendMessage`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            chat_id: TELEGRAM_SUPPORT_CHAT_ID,
            text,
            ...(buttons ? { reply_markup: buttons } : {}),
        }),
    });

    if (!res.ok) {
        const errorText = await res.text().catch(() => "");
        throw new Error(`Telegram sendMessage failed: ${res.status} ${errorText}`);
    }

    return res.json().catch(() => null);
}

export function buildChatButtons(refId: string) {
    return {
        inline_keyboard: [
            [
                {
                    text: "✅ Accept Chat",
                    callback_data: `accept_${refId}`,
                },
                {
                    text: "❌ Close",
                    callback_data: `close_${refId}`,
                },
            ],
        ],
    };
}