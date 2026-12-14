import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import {
  createSession,
  createVerificationToken,
  hashPassword,
} from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { signupSchema } from "@/lib/validations";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rl = checkRateLimit(`auth:signup:${ip}`, 10, 15 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many signup attempts. Please try again later." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const { name, email, password } = parsed.data;
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        profile: {
          create: {
            experienceLevel: "BEGINNER",
            weeklyWorkoutTarget: 3,
          },
        },
        notifications: {
          create: {
            type: "SYSTEM",
            title: "Welcome to FITROOT",
            message: "Explore beginner home workouts or RSVP for an upcoming walking club.",
            linkUrl: "/workouts",
          },
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        emailVerified: true,
      },
    });

    const verifyToken = await createVerificationToken(user.id, "EMAIL_VERIFY", 24 * 60);
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const verifyUrl = `${appUrl}/verify-email?token=${verifyToken}`;

    await createSession(user.id, {
      userAgent: request.headers.get("user-agent"),
      ipAddress: ip,
    });

    const includeDevLink =
      process.env.NODE_ENV !== "production" && !process.env.EMAIL_PROVIDER_API_KEY;

    return NextResponse.json(
      {
        user,
        message: "Account created successfully.",
        ...(includeDevLink ? { devVerificationUrl: verifyUrl } : {}),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json(
      { error: "Unable to create account right now." },
      { status: 500 }
    );
  }
}
