import { NextResponse } from "next/server";
import ImageKit from "imagekit";

const imagekit = new ImageKit({
    publicKey: process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY || "public_HBdCFcQpS2Pl6kC43pstPsP2eD0=",
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY || "private_w9D1FpP/hIMGnFwptkC2MEJqhAY=",
    urlEndpoint: process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT || "https://ik.imagekit.io/wv7i1dxbp",
});

export async function GET() {
    try {
        const auth = imagekit.getAuthenticationParameters();
        return NextResponse.json(auth);
    } catch (error) {
        console.error("ImageKit auth error:", error);
        return NextResponse.json(
            { message: "ImageKit authentication failed" },
            { status: 500 }
        );
    }
}