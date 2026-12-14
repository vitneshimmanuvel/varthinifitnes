import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { FavouritesGrid } from "@/components/dashboard/favourites-grid";

export const dynamic = "force-dynamic";

export default async function DashboardFavouritesPage() {
  const user = await requireUser();
  const favs = await prisma.favouriteWorkout.findMany({
    where: { userId: user.id },
    include: {
      workout: { include: { category: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-[#123D2C]">
        Favourite Workouts
      </h1>
      <FavouritesGrid
        initial={favs.map((f) => ({
          id: f.id,
          workout: {
            id: f.workout.id,
            slug: f.workout.slug,
            title: f.workout.title,
            level: f.workout.level,
            durationMinutes: f.workout.durationMinutes,
            thumbnailUrl: f.workout.thumbnailUrl,
            categoryName: f.workout.category.name,
          },
        }))}
      />
    </div>
  );
}
