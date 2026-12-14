import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { AuthError, requireUser } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = (await request.json().catch(() => ({}))) as {
      action?: "cancel" | "resume";
      subscriptionId?: string;
    };

    const action = body.action || "cancel";
    const sub = await prisma.subscription.findFirst({
      where: {
        userId: user.id,
        ...(body.subscriptionId ? { id: body.subscriptionId } : {}),
        status: "ACTIVE",
      },
      include: { membership: true },
      orderBy: { createdAt: "desc" },
    });

    if (!sub) {
      return NextResponse.json(
        { error: "No active paid subscription found." },
        { status: 404 }
      );
    }

    if (action === "resume") {
      const updated = await prisma.subscription.update({
        where: { id: sub.id },
        data: { autoRenew: true, cancelledAt: null },
      });
      return NextResponse.json({ subscription: updated });
    }

    const updated = await prisma.subscription.update({
      where: { id: sub.id },
      data: {
        autoRenew: false,
        cancelledAt: new Date(),
      },
    });

    await prisma.notification.create({
      data: {
        userId: user.id,
        type: "SUBSCRIPTION",
        title: "Auto-renewal disabled",
        message: `Your ${sub.membership.name} access remains active until ${sub.currentPeriodEnd.toLocaleDateString("en-IN")}.`,
        linkUrl: "/dashboard/membership",
      },
    });

    return NextResponse.json({ subscription: updated });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("Subscription update error:", error);
    return NextResponse.json({ error: "Failed to update subscription" }, { status: 500 });
  }
}
