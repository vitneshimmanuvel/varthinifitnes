import { prisma } from "@/lib/db";
import { AdminWorkoutManager } from "@/components/admin/workout-manager";

export const dynamic = "force-dynamic";

export default async function AdminWorkoutsPage() {
  const [workouts, categories] = await Promise.all([
    prisma.workout.findMany({
      include: {
        category: { select: { name: true } },
        _count: { select: { completions: true, favourites: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.workoutCategory.findMany({
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  return <AdminWorkoutManager initialWorkouts={workouts} categories={categories} />;
}
