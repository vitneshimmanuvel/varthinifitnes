import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { AuthError, requireUser } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { getTierRank } from "@/lib/utils";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const rl = checkRateLimit(`event:register:${user.id}`, 15, 60_000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }

    const { id: eventId } = await context.params;

    const result = await prisma.$transaction(async (tx) => {
      const event = await tx.communityEvent.findUnique({
        where: { id: eventId, isPublished: true },
      });

      if (!event) {
        return { error: "Event not found", status: 404 as const };
      }

      if (event.eventDate <= new Date()) {
        return { error: "Registration closed for past events", status: 400 as const };
      }

      if (getTierRank(user.activeTier) < getTierRank(event.requiredTier)) {
        return {
          error: `This community session requires a ${event.requiredTier} membership.`,
          status: 403 as const,
        };
      }

      const existing = await tx.eventRegistration.findUnique({
        where: { userId_eventId: { userId: user.id, eventId } },
      });

      if (existing && existing.status === "REGISTERED") {
        return { error: "You are already registered for this event.", status: 409 as const };
      }

      // Atomic conditional seat increment to prevent overbooking under concurrency
      const updated = await tx.communityEvent.updateMany({
        where: {
          id: eventId,
          bookedSeats: { lt: event.capacity },
        },
        data: {
          bookedSeats: { increment: 1 },
        },
      });

      if (updated.count === 0) {
        return { error: "This event is currently full.", status: 409 as const };
      }

      const registration = existing
        ? await tx.eventRegistration.update({
            where: { id: existing.id },
            data: { status: "REGISTERED", cancelledAt: null, registeredAt: new Date() },
          })
        : await tx.eventRegistration.create({
            data: { userId: user.id, eventId, status: "REGISTERED" },
          });

      await tx.notification.create({
        data: {
          userId: user.id,
          type: "EVENT",
          title: `Registered: ${event.title}`,
          message: `See you at ${event.locationName}, ${event.city}.`,
          linkUrl: "/dashboard/events",
        },
      });

      return { registration, status: 201 as const };
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    return NextResponse.json({ registration: result.registration }, { status: 201 });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("Event register error:", error);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id: eventId } = await context.params;

    const result = await prisma.$transaction(async (tx) => {
      const existing = await tx.eventRegistration.findUnique({
        where: { userId_eventId: { userId: user.id, eventId } },
      });

      if (!existing || existing.status !== "REGISTERED") {
        return { error: "Active registration not found", status: 404 as const };
      }

      await tx.eventRegistration.update({
        where: { id: existing.id },
        data: { status: "CANCELLED", cancelledAt: new Date() },
      });

      await tx.communityEvent.updateMany({
        where: { id: eventId, bookedSeats: { gt: 0 } },
        data: { bookedSeats: { decrement: 1 } },
      });

      return { ok: true, status: 200 as const };
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("Event cancel error:", error);
    return NextResponse.json({ error: "Cancellation failed" }, { status: 500 });
  }
}
