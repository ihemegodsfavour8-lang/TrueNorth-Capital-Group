import { NextResponse, NextRequest } from "next/server";
import { decode } from "next-auth/jwt";
import { cookies } from "next/headers";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import ImageKit from "imagekit";
import KycDocument from "@/models/KycDocument";
import { notifyEvent } from "@/lib/notifications/service";

const imagekit = new ImageKit({
  publicKey: process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY || "your_public_key",
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY || "your_private_key",
  urlEndpoint: process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT || "https://ik.imagekit.io/your_endpoint"
});

function isImageKitConfigured() {
    const pub = process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY;
    const priv = process.env.IMAGEKIT_PRIVATE_KEY;
    const endpoint = process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT;
    if (!pub || !priv || !endpoint) return false;
    if (pub === "your_public_key" || priv === "your_private_key") return false;
    if (endpoint.includes("your_endpoint")) return false;
    return true;
}

export async function POST(req: NextRequest) {
    try {
        const cookieStore = await cookies();
        const tokenValue = 
            cookieStore.get("next-auth.session-token")?.value || 
            cookieStore.get("__Secure-next-auth.session-token")?.value;

        if (!tokenValue) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        const secret = process.env.NEXTAUTH_SECRET || "fallback-secret-for-development-use-only";
        const decoded = await decode({ token: tokenValue, secret });

        if (!decoded || !decoded.id) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        await dbConnect();
        const userId = decoded.id as string;

        const formData = await req.formData();
        
        const frontIdFile = formData.get("frontId") as File;
        const backIdFile = formData.get("backId") as File;
        const selfieFile = formData.get("selfie") as File;
        const proofOfAddressFile = formData.get("proofOfAddress") as File;
        
        const questionnaire = {
            riskTolerance: formData.get("riskTolerance"),
            returnExpectation: formData.get("returnExpectation"),
        };

        if (!frontIdFile || !backIdFile || !selfieFile || !proofOfAddressFile) {
            return NextResponse.json({ message: "All KYC documents are required" }, { status: 400 });
        }

        const useImageKit = isImageKitConfigured();

        const uploadFile = async (file: File, name: string) => {
            const bytes = await file.arrayBuffer();
            const buffer = Buffer.from(bytes);
            return imagekit.upload({
                file: buffer,
                fileName: `${userId}_${name}_${Date.now()}`,
                folder: "/kyc_documents",
            });
        };

        const saveFileToDb = async (file: File, docType: "frontId" | "backId" | "selfie" | "proofOfAddress") => {
            const bytes = await file.arrayBuffer();
            const buffer = Buffer.from(bytes);
            await KycDocument.findOneAndUpdate(
                { userId, docType },
                {
                    userId,
                    docType,
                    contentType: file.type || "application/octet-stream",
                    data: buffer,
                },
                { upsert: true }
            );
            return `/api/admin/kyc/document?userId=${encodeURIComponent(userId)}&type=${encodeURIComponent(docType)}`;
        };

        const [frontIdUrl, backIdUrl, selfieUrl, proofOfAddressUrl] = await Promise.all(
            useImageKit
                ? [
                      uploadFile(frontIdFile, "front").then((r) => r.url),
                      uploadFile(backIdFile, "back").then((r) => r.url),
                      uploadFile(selfieFile, "selfie").then((r) => r.url),
                      uploadFile(proofOfAddressFile, "proof_of_address").then((r) => r.url),
                  ]
                : [
                      saveFileToDb(frontIdFile, "frontId"),
                      saveFileToDb(backIdFile, "backId"),
                      saveFileToDb(selfieFile, "selfie"),
                      saveFileToDb(proofOfAddressFile, "proofOfAddress"),
                  ]
        );

        const personalDetailsRaw = formData.get("personalDetails");
        const investorProfileRaw = formData.get("investorProfile");
        const complianceRaw = formData.get("compliance");

        const safeParse = (val: unknown) => {
            if (typeof val !== "string") return null;
            try {
                return JSON.parse(val);
            } catch {
                return null;
            }
        };

        const personalDetails = safeParse(personalDetailsRaw);
        const investorProfile = safeParse(investorProfileRaw);
        const compliance = safeParse(complianceRaw);

        await User.findByIdAndUpdate(userId, {
            onboardingStatus: "under_review",
            questionnaire,
            personalDetails,
            investorProfile,
            compliance,
            kycDocuments: {
                frontIdUrl,
                backIdUrl,
                selfieUrl,
                proofOfAddressUrl,
            }
        });

        const u = (await User.findById(userId).select("email name").lean()) as unknown as
            | { email?: string; name?: string }
            | null;
        notifyEvent({
            type: "admin_kyc_submitted",
            user: {
                id: String(userId),
                name: String(u?.name || "—"),
                email: String(u?.email || ""),
            },
            timestamp: new Date(),
        });

        return NextResponse.json({ message: "Onboarding submitted successfully" }, { status: 200 });

    } catch (error: unknown) {
        console.error("Onboarding submission error:", error);
        return NextResponse.json(
            { message: "Internal server error" },
            { status: 500 }
        );
    }
}
