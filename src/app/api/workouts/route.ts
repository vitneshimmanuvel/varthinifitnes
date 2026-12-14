import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import type { ExperienceLevel, Prisma } from "@prisma/client";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category") || undefined;
    const level = searchParams.get("level") as ExperienceLevel | null;
    const maxDuration = searchParams.get("maxDuration");
    const equipment = searchParams.get("equipment") || undefined;
    const q = searchParams.get("q")?.trim() || undefined;
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const pageSize = Math.min(24, Math.max(1, Number(searchParams.get("pageSize") || 12)));

    const where: Prisma.WorkoutWhereInput = {
      isPublished: true,
    };

    if (category && category !== "all") {
      where.category = { slug: category };
    }
    if (level && ["BEGINNER", "INTERMEDIATE", "ADVANCED"].includes(level)) {
      where.level = level;
    }
    if (maxDuration && !Number.isNaN(Number(maxDuration))) {
      where.durationMinutes = { lte: Number(maxDuration) };
    }
    if (equipment && equipment !== "all") {
      where.equipment = { has: equipment };
    }
    if (q) {
      where.OR = [
        { title: { contains: q, mode: "insensitive" } },
        { summary: { contains: q, mode: "insensitive" } },
        { instructorName: { contains: q, mode: "insensitive" } },
      ];
    }

    const user = await getCurrentUser();

    const [total, workouts, categories, userFavs, userCompletions] = await Promise.all([
      prisma.workout.count({ where }),
      prisma.workout.findMany({
        where,
        include: { category: true },
        orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.workoutCategory.findMany({ orderBy: { sortOrder: "asc" } }),
      user
        ? prisma.favouriteWorkout.findMany({
            where: { userId: user.id },
            select: { workoutId: true },
          })
        : Promise.resolve([]),
      user
        ? prisma.workoutCompletion.findMany({
            where: { userId: user.id },
            select: { workoutId: true },
          })
        : Promise.resolve([]),
    ]);

    const favSet = new Set(userFavs.map((f) => f.workoutId));
    const completedSet = new Set(userCompletions.map((c) => c.workoutId));

    return NextResponse.json({
      workouts: workouts.map((w) => ({
        ...w,
        isFavourite: favSet.has(w.id),
        isCompleted: completedSet.has(w.id),
      })),
      categories,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.max(1, Math.ceil(total / pageSize)),
      },
    });
  } catch (error) {
    console.error("Workouts GET error:", error);
    return NextResponse.json({ error: "Failed to load workouts" }, { status: 500 });
  }
}
