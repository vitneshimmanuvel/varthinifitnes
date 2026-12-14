import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { AuthError, requireUser } from "@/lib/auth";
import { profileUpdateSchema } from "@/lib/validations";

export async function GET() {
  try {
    const user = await requireUser();
    const full = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        name: true,
        email: true,
        emailVerified: true,
        createdAt: true,
        profile: true,
      },
    });
    return NextResponse.json({ profile: full });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Failed to load profile" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await requireUser();
    const body = await request.json();
    const parsed = profileUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid profile data" },
        { status: 400 }
      );
    }

    const { name, phone, city, bio, experienceLevel, weeklyWorkoutTarget, preferredTime } =
      parsed.data;

    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: { name },
      }),
      prisma.userProfile.upsert({
        where: { userId: user.id },
        update: {
          phone: phone || null,
          city: city || null,
          bio: bio || null,
          experienceLevel,
          weeklyWorkoutTarget,
          preferredTime: preferredTime || null,
        },
        create: {
          userId: user.id,
          phone: phone || null,
          city: city || null,
          bio: bio || null,
          experienceLevel,
          weeklyWorkoutTarget,
          preferredTime: preferredTime || null,
        },
      }),
    ]);

    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("Profile update error:", error);
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}
