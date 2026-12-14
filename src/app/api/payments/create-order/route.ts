import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { AuthError, requireUser } from "@/lib/auth";
import { getRazorpayClient, getRazorpayPaymentMode } from "@/lib/razorpay";
import { checkRateLimit } from "@/lib/rate-limit";
import { createOrderSchema } from "@/lib/validations";

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const rl = checkRateLimit(`pay:order:${user.id}`, 10, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many checkout requests. Please wait a moment." },
        { status: 429 }
      );
    }

    const mode = getRazorpayPaymentMode();
    if (mode === "unconfigured") {
      return NextResponse.json(
        {
          error:
            "Razorpay is not configured in this environment. Add RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET, and NEXT_PUBLIC_RAZORPAY_KEY_ID for live payments, or set RAZORPAY_DEMO_MODE=true for sandbox testing.",
          missingEnvVars: [
            "RAZORPAY_KEY_ID",
            "RAZORPAY_KEY_SECRET",
            "RAZORPAY_WEBHOOK_SECRET",
            "NEXT_PUBLIC_RAZORPAY_KEY_ID",
          ],
        },
        { status: 503 }
      );
    }

    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid plan selection" },
        { status: 400 }
      );
    }

    // Authoritative server-side price lookup from PostgreSQL (never trust frontend price)
    const membership = await prisma.membership.findUnique({
      where: { tier: parsed.data.tier, isActive: true },
    });
    if (!membership) {
      return NextResponse.json({ error: "Selected membership plan not found." }, { status: 404 });
    }

    const amountInr =
      parsed.data.billingCycle === "YEARLY"
        ? membership.yearlyPriceInr
        : membership.monthlyPriceInr;
    const amountPaise = amountInr * 100;

    if (amountPaise <= 0) {
      return NextResponse.json({ error: "Invalid plan price." }, { status: 400 });
    }

    const planName = `FITROOT ${membership.name} (${parsed.data.billingCycle})`;

    if (mode === "demo") {
      const demoOrderId = `order_demo_${crypto.randomBytes(8).toString("hex")}`;

      await prisma.payment.create({
        data: {
          userId: user.id,
          membershipTier: membership.tier,
          billingCycle: parsed.data.billingCycle,
          amountInr,
          amountPaise,
          currency: "INR",
          status: "CREATED",
          razorpayOrderId: demoOrderId,
        },
      });

      return NextResponse.json({
        mode: "demo",
        orderId: demoOrderId,
        amountPaise,
        amountInr,
        currency: "INR",
        planName,
        tier: membership.tier,
        billingCycle: parsed.data.billingCycle,
        prefill: {
          name: user.name,
          email: user.email,
        },
      });
    }

    const razorpay = getRazorpayClient();
    const receipt = `fr_${user.id.slice(-8)}_${Date.now()}`;
    const order = await razorpay.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt,
      notes: {
        userId: user.id,
        tier: membership.tier,
        billingCycle: parsed.data.billingCycle,
      },
    });

    await prisma.payment.create({
      data: {
        userId: user.id,
        membershipTier: membership.tier,
        billingCycle: parsed.data.billingCycle,
        amountInr,
        amountPaise,
        currency: "INR",
        status: "CREATED",
        razorpayOrderId: order.id,
      },
    });

    return NextResponse.json({
      mode: "live",
      orderId: order.id,
      amountPaise,
      amountInr,
      currency: "INR",
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      planName,
      tier: membership.tier,
      billingCycle: parsed.data.billingCycle,
      prefill: {
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("Create Razorpay order error:", error);
    return NextResponse.json(
      { error: "Unable to initiate Razorpay checkout order." },
      { status: 500 }
    );
  }
}
