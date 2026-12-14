import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { AuthError, requireUser } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { activatePlanSchema } from "@/lib/validations";

/**
 * Simple one-click plan activation (no external payment gateway).
 * Price is always read from the database, never trusted from the client.
 */
export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const rl = checkRateLimit(`plan:activate:${user.id}`, 10, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please wait a moment." },
        { status: 429 }
      );
    }

    const parsed = activatePlanSchema.safeParse(await request.json().catch(() => ({})));
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid plan selection" },
        { status: 400 }
      );
    }

    const { tier, billingCycle } = parsed.data;
    const membership = await prisma.membership.findUnique({
      where: { tier, isActive: true },
    });
    if (!membership) {
      return NextResponse.json({ error: "Selected plan not found." }, { status: 404 });
    }

    const amountInr =
      billingCycle === "YEARLY" ? membership.yearlyPriceInr : membership.monthlyPriceInr;
    const now = new Date();
    const periodEnd = new Date(now);
    periodEnd.setDate(periodEnd.getDate() + (billingCycle === "YEARLY" ? 365 : 30));
    const reference = `FR-${crypto.randomBytes(5).toString("hex").toUpperCase()}`;

    const subscription = await prisma.$transaction(async (tx) => {
      await tx.subscription.updateMany({
        where: { userId: user.id, status: "ACTIVE" },
        data: { status: "EXPIRED", autoRenew: false },
      });

      const sub = await tx.subscription.create({
        data: {
          userId: user.id,
          membershipId: membership.id,
          billingCycle,
          status: "ACTIVE",
          autoRenew: true,
          currentPeriodStart: now,
          currentPeriodEnd: periodEnd,
        },
      });

      // Keep a billing record for history & admin revenue analytics
      await tx.payment.create({
        data: {
          userId: user.id,
          subscriptionId: sub.id,
          membershipTier: membership.tier,
          billingCycle,
          amountInr,
          amountPaise: amountInr * 100,
          currency: "INR",
          status: "CAPTURED",
          razorpayOrderId: reference,
          verifiedAt: now,
        },
      });

      await tx.notification.create({
        data: {
          userId: user.id,
          type: "SUBSCRIPTION",
          title: `FITROOT ${membership.name} Activated`,
          message: `Your ${billingCycle.toLowerCase()} plan is active through ${periodEnd.toLocaleDateString("en-IN")}.`,
          linkUrl: "/dashboard/membership",
        },
      });

      return sub;
    });

    return NextResponse.json({
      ok: true,
      subscriptionId: subscription.id,
      tier: membership.tier,
      reference,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("Activate plan error:", error);
    return NextResponse.json({ error: "Unable to activate plan." }, { status: 500 });
  }
}
