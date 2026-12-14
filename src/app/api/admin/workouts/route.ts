import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { AuthError, requireAdmin } from "@/lib/auth";
import { workoutAdminSchema } from "@/lib/validations";
import { slugify } from "@/lib/utils";

export async function GET() {
  try {
    await requireAdmin();
    const [workouts, categories] = await Promise.all([
      prisma.workout.findMany({
        include: {
          category: true,
          _count: { select: { completions: true, favourites: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.workoutCategory.findMany({ orderBy: { sortOrder: "asc" } }),
    ]);
    return NextResponse.json({ workouts, categories });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Failed to load workouts" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const parsed = workoutAdminSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid workout payload" },
        { status: 400 }
      );
    }

    const slug = parsed.data.slug ? slugify(parsed.data.slug) : slugify(parsed.data.title);
    const workout = await prisma.workout.create({
      data: {
        ...parsed.data,
        slug,
        videoUrl: parsed.data.videoUrl || null,
      },
      include: { category: true },
    });
    return NextResponse.json({ workout }, { status: 201 });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("Create workout error:", error);
    return NextResponse.json({ error: "Failed to create workout" }, { status: 500 });
  }
}
