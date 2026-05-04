import { NextResponse, NextRequest } from "next/server";
import { decode } from "next-auth/jwt";
import { cookies } from "next/headers";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import { notifyEvent } from "@/lib/notifications/service";

export async function POST(req: NextRequest) {
    try {
        const cookieStore = await cookies();

        const tokenValue =
            cookieStore.get("next-auth.session-token")?.value ||
            cookieStore.get("__Secure-next-auth.session-token")?.value;

        if (!tokenValue) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        const secret = process.env.NEXTAUTH_SECRET;

        if (!secret) {
            return NextResponse.json(
                { message: "Server authentication is not configured." },
                { status: 500 }
            );
        }

        const decoded = await decode({
            token: tokenValue,
            secret,
        });

        const userId = decoded?.id || decoded?.sub;

        if (!userId) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        await dbConnect();

        const body = await req.json().catch(() => null);

        if (!body) {
            return NextResponse.json(
                { message: "Invalid request body." },
                { status: 400 }
            );
        }

        const {
            frontIdUrl,
            backIdUrl,
            selfieUrl,
            proofOfAddressUrl,
            personalDetails,
            investorProfile,
            compliance,
            riskTolerance,
            returnExpectation,
        } = body;

        if (!frontIdUrl || !backIdUrl || !selfieUrl || !proofOfAddressUrl) {
            return NextResponse.json(
                { message: "All KYC document uploads are required." },
                { status: 400 }
            );
        }

        await User.findByIdAndUpdate(
            String(userId),
            {
                onboardingStatus: "under_review",
                questionnaire: {
                    riskTolerance: String(riskTolerance || ""),
                    returnExpectation: String(returnExpectation || ""),
                },
                personalDetails,
                investorProfile,
                compliance,
                kycDocuments: {
                    frontIdUrl,
                    backIdUrl,
                    selfieUrl,
                    proofOfAddressUrl,
                },
            },
            { new: true }
        );

        const u = (await User.findById(String(userId))
            .select("email name")
            .lean()) as { email?: string; name?: string } | null;

        try {
            await notifyEvent({
                type: "admin_kyc_submitted",
                user: {
                    id: String(userId),
                    name: String(u?.name || "—"),
                    email: String(u?.email || ""),
                },
                timestamp: new Date(),
            });
        } catch (notifyError) {
            console.error("KYC notification failed:", notifyError);
        }

        return NextResponse.json(
            { message: "Onboarding submitted successfully." },
            { status: 200 }
        );
    } catch (error: unknown) {
        console.error("Onboarding submission error:", error);

        return NextResponse.json(
            {
                message:
                    error instanceof Error
                        ? error.message
                        : "Internal server error",
            },
            { status: 500 }
        );
    }
}