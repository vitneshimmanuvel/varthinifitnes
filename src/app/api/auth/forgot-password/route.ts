import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { createVerificationToken } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { forgotPasswordSchema } from "@/lib/validations";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rl = checkRateLimit(`auth:forgot:${ip}`, 8, 15 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many reset requests. Please try again later." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = forgotPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid email" },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: parsed.data.email },
    });

    let devResetUrl: string | undefined;
    if (user && user.isActive) {
      const token = await createVerificationToken(user.id, "PASSWORD_RESET", 30);
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
      if (process.env.NODE_ENV !== "production" && !process.env.EMAIL_PROVIDER_API_KEY) {
        devResetUrl = `${appUrl}/reset-password?token=${token}`;
      }
    }

    return NextResponse.json({
      message: "If an account exists for that email, a reset link has been issued.",
      ...(devResetUrl ? { devResetUrl } : {}),
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json(
      { error: "Unable to process password reset request." },
      { status: 500 }
    );
  }
}
