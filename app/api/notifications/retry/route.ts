// POST /api/notifications/retry
//
// Retries failed NotificationLog entries that have remaining attempts.
// Admin-only. Can be triggered by a cron job (e.g., every 15 minutes).
//
// Cron example (vercel.json):
//   { "crons": [{ "path": "/api/notifications/retry", "schedule": "0,15,30,45 * * * *" }] }
//
// Manual trigger:
//   curl -X POST https://yourdomain.com/api/notifications/retry
//
// Query params:
//   ?limit=50      - max entries to process per run (default 50)
//   ?maxAgeDays=1  - only retry entries younger than N days (default 1)

import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import { isAdminFromCookies } from "@/lib/auth";
import NotificationLog from "@/models/NotificationLog";
import { retryEmailNotification } from "@/lib/notifications/queue";
import { retryTelegramNotification } from "@/lib/notifications/telegram";

export async function POST(req: Request) {
    if (!(await isAdminFromCookies())) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();

    const url = new URL(req.url);
    const limit = Math.min(Number(url.searchParams.get("limit") ?? 50), 200);
    const maxAgeDays = Number(url.searchParams.get("maxAgeDays") ?? 1);
    const since = new Date(Date.now() - maxAgeDays * 24 * 60 * 60 * 1000);

    // Find failed entries with remaining attempts, within the age window
    const failedLogs = await NotificationLog.find({
        status: "failed",
        createdAt: { $gte: since },
        $expr: { $lt: ["$attempts", "$maxAttempts"] },
    })
        .sort({ createdAt: 1 })
        .limit(limit)
        .lean();

    if (failedLogs.length === 0) {
        return NextResponse.json({ retried: 0, succeeded: 0, message: "No failed notifications to retry." });
    }

    let succeeded = 0;
    let failed = 0;

    await Promise.allSettled(
        failedLogs.map(async (log) => {
            const id = String(log._id);
            const ok =
                log.channel === "telegram"
                    ? await retryTelegramNotification(id)
                    : await retryEmailNotification(id);
            if (ok) succeeded++;
            else failed++;
        })
    );

    return NextResponse.json({
        retried: failedLogs.length,
        succeeded,
        failed,
        message: `Retried ${failedLogs.length} notification(s): ${succeeded} succeeded, ${failed} failed.`,
    });
}

/**
 * GET /api/notifications/retry
 * Returns a summary of the current notification queue health.
 */
export async function GET() {
    if (!(await isAdminFromCookies())) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();

    const [pending, sent, failed, retryable] = await Promise.all([
        NotificationLog.countDocuments({ status: "pending" }),
        NotificationLog.countDocuments({ status: "sent" }),
        NotificationLog.countDocuments({ status: "failed" }),
        NotificationLog.countDocuments({
            status: "failed",
            $expr: { $lt: ["$attempts", "$maxAttempts"] },
        }),
    ]);

    const recentFailed = await NotificationLog.find({ status: "failed" })
        .sort({ createdAt: -1 })
        .limit(10)
        .select("type channel recipient subject attempts maxAttempts error createdAt")
        .lean();

    return NextResponse.json({
        summary: { pending, sent, failed, retryable },
        recentFailed,
    });
}
