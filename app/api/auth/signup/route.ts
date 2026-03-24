import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import { notifyAdminEmail } from "@/lib/adminNotify";

export async function POST(req: Request) {
    try {
        const { name, email, password, phone, countryOfResidence } = await req.json();

        if (!name || !email || !password || !phone || !countryOfResidence) {
            return NextResponse.json(
                { message: "All fields are required" },
                { status: 400 }
            );
        }

        if (password.length < 6) {
            return NextResponse.json(
                { message: "Password must be at least 6 characters long" },
                { status: 400 }
            );
        }

        await dbConnect();

        // Check if user already exists
        const userExists = await User.findOne({ email });
        if (userExists) {
            return NextResponse.json(
                { message: "User with this email already exists" },
                { status: 400 }
            );
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Create user
        const newUser = await User.create({
            name,
            email,
            phone,
            countryOfResidence,
            password: hashedPassword,
        });

        notifyAdminEmail({
            subject: "New user account created",
            text: `A new user account was created.\n\nName: ${String(name)}\nEmail: ${String(email)}\nPhone: ${String(phone)}\nCountry: ${String(countryOfResidence)}\nUser ID: ${String(newUser._id)}\n\nAdmin: /admin/users\n`,
        }).catch(() => null);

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
