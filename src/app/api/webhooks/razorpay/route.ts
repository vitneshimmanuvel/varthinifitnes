import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyRazorpayWebhookSignature } from "@/lib/razorpay";

interface RazorpayWebhookPayload {
  event: string;
  payload?: {
    payment?: {
      entity?: {
        id: string;
        order_id: string;
        status: string;
        error_description?: string | null;
      };
    };
  };
}

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("x-razorpay-signature") || "";

    if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
      return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 });
    }

    const event = JSON.parse(rawBody) as RazorpayWebhookPayload;
    const entity = event.payload?.payment?.entity;

    if (!entity?.order_id) {
      return NextResponse.json({ received: true });
    }

    const payment = await prisma.payment.findUnique({
      where: { razorpayOrderId: entity.order_id },
    });

    if (!payment) {
      return NextResponse.json({ received: true });
    }

    if (event.event === "payment.captured" && payment.status !== "CAPTURED") {
      const membership = await prisma.membership.findUnique({
        where: { tier: payment.membershipTier },
      });

      if (membership) {
        const now = new Date();
        const periodEnd = new Date(now);
        periodEnd.setDate(
          periodEnd.getDate() + (payment.billingCycle === "YEARLY" ? 365 : 30)
        );

        await prisma.$transaction(async (tx) => {
          await tx.subscription.updateMany({
            where: { userId: payment.userId, status: "ACTIVE" },
            data: { status: "EXPIRED", autoRenew: false },
          });

          const sub = await tx.subscription.create({
            data: {
              userId: payment.userId,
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
              razorpayPaymentId: entity.id,
              verifiedAt: now,
            },
          });
        });
      }
    } else if (event.event === "payment.failed" && payment.status === "CREATED") {
      await prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: "FAILED",
          razorpayPaymentId: entity.id,
          failureReason: entity.error_description || "Payment failed at gateway",
        },
      });
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Razorpay webhook error:", error);
    return NextResponse.json({ error: "Webhook processing error" }, { status: 500 });
  }
}
