import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { AuthError, requireUser } from "@/lib/auth";
import { verifyRazorpayPaymentSignature } from "@/lib/razorpay";
import { verifyPaymentSchema } from "@/lib/validations";

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = await request.json();
    const parsed = verifyPaymentSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid payment verification payload" },
        { status: 400 }
      );
    }

    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = parsed.data;

    // Cryptographic HMAC-SHA256 verification on backend
    const validSignature = verifyRazorpayPaymentSignature({
      orderId: razorpayOrderId,
      paymentId: razorpayPaymentId,
      signature: razorpaySignature,
    });

    if (!validSignature) {
      await prisma.payment.updateMany({
        where: { razorpayOrderId, userId: user.id, status: "CREATED" },
        data: { status: "FAILED", failureReason: "Signature verification failed" },
      });
      return NextResponse.json(
        { error: "Payment signature verification failed." },
        { status: 400 }
      );
    }

    const payment = await prisma.payment.findUnique({
      where: { razorpayOrderId },
    });

    if (!payment || payment.userId !== user.id) {
      return NextResponse.json({ error: "Payment order not found." }, { status: 404 });
    }

    if (payment.status === "CAPTURED" && payment.subscriptionId) {
      return NextResponse.json({
        verified: true,
        subscriptionId: payment.subscriptionId,
      });
    }

    const membership = await prisma.membership.findUnique({
      where: { tier: payment.membershipTier },
    });
    if (!membership) {
      return NextResponse.json({ error: "Membership plan missing." }, { status: 500 });
    }

    const now = new Date();
    const periodEnd = new Date(now);
    periodEnd.setDate(
      periodEnd.getDate() + (payment.billingCycle === "YEARLY" ? 365 : 30)
    );

    const subscription = await prisma.$transaction(async (tx) => {
      // Expire any previous active subscription before activating the newly paid one
      await tx.subscription.updateMany({
        where: { userId: user.id, status: "ACTIVE" },
        data: { status: "EXPIRED", autoRenew: false },
      });

      const sub = await tx.subscription.create({
        data: {
          userId: user.id,
          membershipId: membership.id,
          billingCycle: payment.billingCycle,
          status: "ACTIVE",
          autoRenew: true,
          currentPeriodStart: now,
          currentPeriodEnd: periodEnd,
        },
      });

      await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: "CAPTURED",
          subscriptionId: sub.id,
          razorpayPaymentId,
          razorpaySignature,
          verifiedAt: now,
        },
      });

      await tx.notification.create({
        data: {
          userId: user.id,
          type: "SUBSCRIPTION",
          title: `FITROOT ${membership.name} Activated`,
          message: `Your ${payment.billingCycle.toLowerCase()} plan is active through ${periodEnd.toLocaleDateString("en-IN")}.`,
          linkUrl: "/dashboard/membership",
        },
      });

      return sub;
    });

    return NextResponse.json({
      verified: true,
      subscriptionId: subscription.id,
      tier: membership.tier,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("Verify payment error:", error);
    return NextResponse.json(
      { error: "Unable to verify payment." },
      { status: 500 }
    );
  }
}
