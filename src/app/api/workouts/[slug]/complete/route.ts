import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { AuthError, requireUser } from "@/lib/auth";
import { workoutCompleteSchema } from "@/lib/validations";
import { getTierRank } from "@/lib/utils";

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const user = await requireUser();
    const { slug } = await context.params;
    const body = await request.json().catch(() => ({}));
    const parsed = workoutCompleteSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const workout = await prisma.workout.findUnique({
      where: { slug, isPublished: true },
    });
    if (!workout) {
      return NextResponse.json({ error: "Workout not found" }, { status: 404 });
    }

    if (getTierRank(user.activeTier) < getTierRank(workout.requiredTier)) {
      return NextResponse.json(
        { error: `This workout requires the ${workout.requiredTier} membership.` },
        { status: 403 }
      );
    }

    const duration = parsed.data.durationMinutes ?? workout.durationMinutes;

    const completion = await prisma.workoutCompletion.create({
      data: {
        userId: user.id,
        workoutId: workout.id,
        durationMinutes: duration,
        notes: parsed.data.notes || null,
      },
      include: {
        workout: { select: { title: true, slug: true } },
      },
    });

    return NextResponse.json({ completion }, { status: 201 });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("Complete workout error:", error);
    return NextResponse.json({ error: "Failed to log workout completion" }, { status: 500 });
  }
}
