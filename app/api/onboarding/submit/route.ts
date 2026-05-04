import { NextResponse, NextRequest } from "next/server";
import { decode } from "next-auth/jwt";
import { cookies } from "next/headers";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import ImageKit from "imagekit";
import KycDocument from "@/models/KycDocument";
import { notifyEvent } from "@/lib/notifications/service";

const MAX_FILE_SIZE_MB = 8;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

const imagekit = new ImageKit({
    publicKey: process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY || "public_HBdCFcQpS2Pl6kC43pstPsP2eD0=",
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY || "private_w9D1FpP/hIMGnFwptkC2MEJqhAY=",
    urlEndpoint: process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT || "https://ik.imagekit.io/wv7i1dxbp",
});

function isImageKitConfigured() {
    const pub = process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY;
    const priv = process.env.IMAGEKIT_PRIVATE_KEY;
    const endpoint = process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT;

    return Boolean(
        pub &&
            priv &&
            endpoint &&
            pub !== "your_public_key" &&
            priv !== "your_private_key" &&
            !endpoint.includes("your_endpoint")
    );
}

function validateFile(file: File, label: string) {
    if (!file || file.size <= 0) {
        throw new Error(`${label} is required.`);
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
        throw new Error(`${label} is too large. Please upload a file under ${MAX_FILE_SIZE_MB}MB.`);
    }
}

function safeParse(val: unknown) {
    if (typeof val !== "string") return null;

    try {
        return JSON.parse(val);
    } catch {
        return null;
    }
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

        if (!decoded || !decoded.id) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        await dbConnect();

        const userId = String(decoded.id);
        const formData = await req.formData();

        const frontIdFile = formData.get("frontId") as File | null;
        const backIdFile = formData.get("backId") as File | null;
        const selfieFile = formData.get("selfie") as File | null;
        const proofOfAddressFile = formData.get("proofOfAddress") as File | null;

        if (!frontIdFile || !backIdFile || !selfieFile || !proofOfAddressFile) {
            return NextResponse.json(
                { message: "All KYC documents are required." },
                { status: 400 }
            );
        }

        validateFile(frontIdFile, "Government ID front");
        validateFile(backIdFile, "Government ID back");
        validateFile(selfieFile, "Selfie holding ID");
        validateFile(proofOfAddressFile, "Proof of address");

        const personalDetails = safeParse(formData.get("personalDetails"));
        const investorProfile = safeParse(formData.get("investorProfile"));
        const compliance = safeParse(formData.get("compliance"));

        if (!personalDetails || !investorProfile || !compliance) {
            return NextResponse.json(
                { message: "Missing or invalid onboarding information." },
                { status: 400 }
            );
        }

        const questionnaire = {
            riskTolerance: String(formData.get("riskTolerance") || ""),
            returnExpectation: String(formData.get("returnExpectation") || ""),
        };

        const useImageKit = isImageKitConfigured();

        const uploadFile = async (file: File, name: string) => {
            const bytes = await file.arrayBuffer();
            const buffer = Buffer.from(bytes);

            const result = await imagekit.upload({
                file: buffer,
                fileName: `${userId}_${name}_${Date.now()}`,
                folder: "/kyc_documents",
                useUniqueFileName: true,
            });

            return result.url;
        };

        const saveFileToDb = async (
            file: File,
            docType: "frontId" | "backId" | "selfie" | "proofOfAddress"
        ) => {
            const bytes = await file.arrayBuffer();
            const buffer = Buffer.from(bytes);

            await KycDocument.findOneAndUpdate(
                { userId, docType },
                {
                    userId,
                    docType,
                    contentType: file.type || "application/octet-stream",
                    data: buffer,
                    updatedAt: new Date(),
                },
                { upsert: true, new: true }
            );

            return `/api/admin/kyc/document?userId=${encodeURIComponent(
                userId
            )}&type=${encodeURIComponent(docType)}`;
        };

        const [frontIdUrl, backIdUrl, selfieUrl, proofOfAddressUrl] = await Promise.all(
            useImageKit
                ? [
                      uploadFile(frontIdFile, "front_id"),
                      uploadFile(backIdFile, "back_id"),
                      uploadFile(selfieFile, "selfie"),
                      uploadFile(proofOfAddressFile, "proof_of_address"),
                  ]
                : [
                      saveFileToDb(frontIdFile, "frontId"),
                      saveFileToDb(backIdFile, "backId"),
                      saveFileToDb(selfieFile, "selfie"),
                      saveFileToDb(proofOfAddressFile, "proofOfAddress"),
                  ]
        );

        await User.findByIdAndUpdate(
            userId,
            {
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
                },
            },
            { new: true }
        );

        const u = (await User.findById(userId).select("email name").lean()) as
            | { email?: string; name?: string }
            | null;

        try {
            await notifyEvent({
                type: "admin_kyc_submitted",
                user: {
                    id: userId,
                    name: String(u?.name || "—"),
                    email: String(u?.email || ""),
                },
                timestamp: new Date(),
            });
        } catch (notifyError) {
            console.error("KYC notification failed:", notifyError);
        }

        return NextResponse.json(
            {
                message: "Onboarding submitted successfully.",
                storage: useImageKit ? "imagekit" : "database",
            },
            { status: 200 }
        );
    } catch (error: unknown) {
        console.error("Onboarding submission error:", error);

        const message =
            error instanceof Error
                ? error.message
                : "Internal server error";

        return NextResponse.json({ message }, { status: 500 });
    }
}