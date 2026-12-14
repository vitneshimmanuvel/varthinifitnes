import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { ProfileEditor } from "@/components/dashboard/profile-editor";

export const dynamic = "force-dynamic";

export default async function DashboardProfilePage() {
  const user = await requireUser();
  const [dbUser, goals] = await Promise.all([
    prisma.user.findUnique({
      where: { id: user.id },
      include: { profile: true },
    }),
    prisma.fitnessGoal.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-[#123D2C]">
        Profile & Goals
      </h1>
      <ProfileEditor
        initialProfile={{
          name: dbUser?.name ?? user.name,
          email: dbUser?.email ?? user.email,
          phone: dbUser?.profile?.phone ?? "",
          city: dbUser?.profile?.city ?? "",
          bio: dbUser?.profile?.bio ?? "",
          experienceLevel: dbUser?.profile?.experienceLevel ?? "BEGINNER",
          weeklyWorkoutTarget: dbUser?.profile?.weeklyWorkoutTarget ?? 4,
          preferredTime: dbUser?.profile?.preferredTime ?? "",
        }}
        initialGoals={goals.map((g) => ({
          id: g.id,
          title: g.title,
          category: g.category,
          targetValue: g.targetValue,
          currentValue: g.currentValue,
          unit: g.unit,
          isCompleted: g.isCompleted,
        }))}
      />
    </div>
  );
}
