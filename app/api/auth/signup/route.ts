import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import { notifyEvent } from "@/lib/notifications/service";
import { normalizeCountry } from "@/lib/countries";

export async function POST(req: Request) {
    try {
        const { name, email, password, phone, countryOfResidence } = await req.json();

        const normalizedEmail = String(email || "").toLowerCase().trim();
        const normalizedCountry = normalizeCountry(String(countryOfResidence || ""));

        if (!name || !normalizedEmail || !password || !countryOfResidence) {
            return NextResponse.json(
                { message: "All fields are required" },
                { status: 400 }
            );
        }

        if (!normalizedCountry) {
            return NextResponse.json(
                { message: "Please select a valid country of residence" },
                { status: 400 }
            );
        }

        if (String(password).length < 6) {
            return NextResponse.json(
                { message: "Password must be at least 6 characters long" },
                { status: 400 }
            );
        }

        await dbConnect();

        const userExists = await User.findOne({ email: normalizedEmail });
        if (userExists) {
            return NextResponse.json(
                { message: "User with this email already exists" },
                { status: 400 }
            );
        }

        const hashedPassword = await bcrypt.hash(String(password), 12);

        const newUser = await User.create({
            name: String(name),
            email: normalizedEmail,
            phone: phone ? String(phone) : undefined,
            countryOfResidence: normalizedCountry,
            password: hashedPassword,
        });

        notifyEvent({
            type: "admin_new_registration",
            user: {
                id: String(newUser._id),
                name: String(name),
                email: normalizedEmail,
            },
            phone: phone ? String(phone) : undefined,
            country: normalizedCountry,
            timestamp: new Date(),
        });

        return NextResponse.json(
            { message: "User registered successfully", userId: newUser._id },
            { status: 201 }
        );
    } catch (error: unknown) {
        console.error("Signup error:", error);
        return NextResponse.json(
            { message: "Internal server error" },
            { status: 500 }
        );
    }
}
