import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { AuthError, requireAdmin } from "@/lib/auth";

export async function GET() {
  try {
    await requireAdmin();
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        emailVerified: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
        profile: { select: { city: true, experienceLevel: true } },
        subscriptions: {
          where: { status: "ACTIVE" },
          include: { membership: { select: { tier: true, name: true } } },
          take: 1,
        },
        _count: { select: { workoutCompletions: true, eventRegistrations: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ users });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Failed to load users" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await requireAdmin();
    const body = (await request.json()) as {
      userId?: string;
      isActive?: boolean;
      role?: "USER" | "ADMIN";
    };

    if (!body.userId) {
      return NextResponse.json({ error: "userId is required" }, { status: 400 });
    }

    if (body.userId === admin.id && body.isActive === false) {
      return NextResponse.json(
        { error: "You cannot deactivate your own admin account." },
        { status: 400 }
      );
    }

    if (body.role && admin.role !== "SUPER_ADMIN") {
      return NextResponse.json(
        { error: "Only SUPER_ADMIN can modify user roles." },
        { status: 403 }
      );
    }

    const updated = await prisma.user.update({
      where: { id: body.userId },
      data: {
        ...(typeof body.isActive === "boolean" ? { isActive: body.isActive } : {}),
        ...(body.role ? { role: body.role } : {}),
      },
      select: { id: true, name: true, email: true, role: true, isActive: true },
    });

    if (body.isActive === false) {
      await prisma.session.deleteMany({ where: { userId: body.userId } });
    }

    return NextResponse.json({ user: updated });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Failed to update user" }, { status: 500 });
  }
}
