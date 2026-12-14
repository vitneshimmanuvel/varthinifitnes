import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { AuthError, requireUser } from "@/lib/auth";
import {
  createDemoPaymentSignature,
  isRazorpayDemoMode,
} from "@/lib/razorpay";
import { checkRateLimit } from "@/lib/rate-limit";

const demoAuthorizeSchema = z.object({
  orderId: z.string().startsWith("order_demo_"),
  outcome: z.enum(["success", "failure"]),
  method: z.enum(["UPI", "CARD", "NETBANKING"]).default("UPI"),
});

export async function POST(request: Request) {
  try {
    const user = await requireUser();

    if (!isRazorpayDemoMode()) {
      return NextResponse.json(
        { error: "Demo checkout endpoint is disabled in this environment." },
        { status: 403 }
      );
    }

    const rl = checkRateLimit(`pay:demo:${user.id}`, 12, 60_000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Too many attempts." }, { status: 429 });
    }

    const body = await request.json();
    const parsed = demoAuthorizeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid demo payment request" },
        { status: 400 }
      );
    }

    const { orderId, outcome, method } = parsed.data;
    const payment = await prisma.payment.findUnique({
      where: { razorpayOrderId: orderId },
    });

    if (!payment || payment.userId !== user.id || payment.status !== "CREATED") {
      return NextResponse.json(
        { error: "Pending demo payment order not found." },
        { status: 404 }
      );
    }

    if (outcome === "failure") {
      const reason = `Demo ${method} payment declined by user`;
      await prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: "FAILED",
          failureReason: reason,
        },
      });
      return NextResponse.json({ ok: false, reason });
    }

    const paymentId = `pay_demo_${crypto.randomBytes(8).toString("hex")}`;
    const signature = createDemoPaymentSignature(orderId, paymentId);

    return NextResponse.json({
      ok: true,
      razorpayOrderId: orderId,
      razorpayPaymentId: paymentId,
      razorpaySignature: signature,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("Demo authorize error:", error);
    return NextResponse.json({ error: "Demo authorization failed." }, { status: 500 });
  }
}
