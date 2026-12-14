import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { AuthError, requireAdmin } from "@/lib/auth";
import { eventAdminSchema } from "@/lib/validations";
import { slugify } from "@/lib/utils";

export async function GET() {
  try {
    await requireAdmin();
    const events = await prisma.communityEvent.findMany({
      include: {
        registrations: {
          where: { status: "REGISTERED" },
          include: { user: { select: { id: true, name: true, email: true } } },
          orderBy: { registeredAt: "desc" },
        },
      },
      orderBy: { eventDate: "asc" },
    });
    return NextResponse.json({ events });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Failed to load events" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const parsed = eventAdminSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid event payload" },
        { status: 400 }
      );
    }

    const slug = parsed.data.slug ? slugify(parsed.data.slug) : slugify(parsed.data.title);
    const event = await prisma.communityEvent.create({
      data: {
        ...parsed.data,
        slug,
        eventDate: new Date(parsed.data.eventDate),
        mapUrl: parsed.data.mapUrl || null,
      },
    });
    return NextResponse.json({ event }, { status: 201 });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("Create event error:", error);
    return NextResponse.json({ error: "Failed to create event" }, { status: 500 });
  }
}
