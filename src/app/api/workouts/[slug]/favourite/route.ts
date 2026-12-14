import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { AuthError, requireUser } from "@/lib/auth";

export async function POST(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const user = await requireUser();
    const { slug } = await context.params;

    const workout = await prisma.workout.findUnique({
      where: { slug, isPublished: true },
      select: { id: true },
    });
    if (!workout) {
      return NextResponse.json({ error: "Workout not found" }, { status: 404 });
    }

    const existing = await prisma.favouriteWorkout.findUnique({
      where: { userId_workoutId: { userId: user.id, workoutId: workout.id } },
    });

    if (existing) {
      await prisma.favouriteWorkout.delete({ where: { id: existing.id } });
      return NextResponse.json({ isFavourite: false });
    }

    await prisma.favouriteWorkout.create({
      data: { userId: user.id, workoutId: workout.id },
    });
    return NextResponse.json({ isFavourite: true });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("Toggle favourite error:", error);
    return NextResponse.json({ error: "Failed to update favourite" }, { status: 500 });
  }
}
