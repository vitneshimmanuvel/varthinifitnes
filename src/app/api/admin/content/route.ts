import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { AuthError, requireAdmin } from "@/lib/auth";
import { siteContentSchema } from "@/lib/validations";
import type { Prisma } from "@prisma/client";

export async function GET() {
  try {
    await requireAdmin();
    const [subscriptions, payments, contents] = await Promise.all([
      prisma.subscription.findMany({
        include: {
          user: { select: { id: true, name: true, email: true } },
          membership: true,
        },
        orderBy: { createdAt: "desc" },
        take: 100,
      }),
      prisma.payment.findMany({
        include: {
          user: { select: { id: true, name: true, email: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 100,
      }),
      prisma.siteContent.findMany({ orderBy: { section: "asc" } }),
    ]);
    return NextResponse.json({ subscriptions, payments, contents });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Failed to load admin records" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const parsed = siteContentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid site content" },
        { status: 400 }
      );
    }

    const record = await prisma.siteContent.upsert({
      where: { key: parsed.data.key },
      update: {
        section: parsed.data.section,
        title: parsed.data.title,
        content: parsed.data.content as Prisma.InputJsonValue,
        isActive: parsed.data.isActive,
      },
      create: {
        key: parsed.data.key,
        section: parsed.data.section,
        title: parsed.data.title,
        content: parsed.data.content as Prisma.InputJsonValue,
        isActive: parsed.data.isActive,
      },
    });
    return NextResponse.json({ content: record });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Failed to save site content" }, { status: 500 });
  }
}
