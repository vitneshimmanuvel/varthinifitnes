import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { WorkoutCatalog } from "@/components/workouts/workout-catalog";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Workouts",
  description:
    "Discover guided beginner, intermediate, and advanced home workouts across full body, strength, cardio, mobility, and flexibility.",
};

export default async function WorkoutsPage() {
  const [user, workouts, categories] = await Promise.all([
    getCurrentUser(),
    prisma.workout.findMany({
      where: { isPublished: true },
      include: { category: true },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
    }),
    prisma.workoutCategory.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  const [favs, completions] = user
    ? await Promise.all([
        prisma.favouriteWorkout.findMany({
          where: { userId: user.id },
          select: { workoutId: true },
        }),
        prisma.workoutCompletion.findMany({
          where: { userId: user.id },
          select: { workoutId: true },
        }),
      ])
    : [[], []];

  const favSet = new Set(favs.map((f) => f.workoutId));
  const compSet = new Set(completions.map((c) => c.workoutId));

  const serialized = workouts.map((w) => ({
    id: w.id,
    slug: w.slug,
    title: w.title,
    summary: w.summary,
    level: w.level,
    durationMinutes: w.durationMinutes,
    caloriesEstimate: w.caloriesEstimate,
    equipment: w.equipment,
    thumbnailUrl: w.thumbnailUrl,
    requiredTier: w.requiredTier,
    instructorName: w.instructorName,
    category: { id: w.category.id, slug: w.category.slug, name: w.category.name },
    isFavourite: favSet.has(w.id),
    isCompleted: compSet.has(w.id),
  }));

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F9F5]">
      <Navbar user={user} />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-display text-3xl font-bold text-[#123D2C] sm:text-4xl">
            Workouts
          </h1>
          <span className="text-sm font-medium text-[#5A675F]">
            {serialized.length} Programmes
          </span>
        </div>

        <WorkoutCatalog
          initialWorkouts={serialized}
          categories={categories}
          isLoggedIn={Boolean(user)}
        />
      </main>
      <Footer />
    </div>
  );
}
