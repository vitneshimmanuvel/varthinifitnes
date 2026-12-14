import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Crown,
  Flame,
  MapPin,
  Trophy,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { WeeklyProgressChart } from "@/components/dashboard/progress-chart";
import { calculateStreakDays, formatDate, formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardOverviewPage() {
  const user = await requireUser();
  const now = new Date();
  const sevenDaysAgo = new Date(now);
  sevenDaysAgo.setDate(now.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const [profile, allCompletions, upcomingRegs, goals, recommendedWorkouts] =
    await Promise.all([
      prisma.userProfile.findUnique({ where: { userId: user.id } }),
      prisma.workoutCompletion.findMany({
        where: { userId: user.id },
        include: { workout: { select: { title: true, slug: true, category: true } } },
        orderBy: { completedAt: "desc" },
      }),
      prisma.eventRegistration.findMany({
        where: {
          userId: user.id,
          status: "REGISTERED",
          event: { eventDate: { gte: now } },
        },
        include: { event: true },
        orderBy: { event: { eventDate: "asc" } },
        take: 3,
      }),
      prisma.fitnessGoal.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 3,
      }),
      prisma.workout.findMany({
        where: { isPublished: true },
        include: { category: true },
        orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
        take: 3,
      }),
    ]);

  const totalCompleted = allCompletions.length;
  const totalMinutes = allCompletions.reduce((sum, c) => sum + c.durationMinutes, 0);
  const streakDays = calculateStreakDays(allCompletions.map((c) => c.completedAt));

  const weeklyCompletions = allCompletions.filter((c) => c.completedAt >= sevenDaysAgo);
  const weeklyTarget = profile?.weeklyWorkoutTarget ?? 4;
  const weeklyProgressPct = Math.min(
    100,
    Math.round((weeklyCompletions.length / Math.max(1, weeklyTarget)) * 100)
  );

  // Build 7-day chart series
  const chartData = Array.from({ length: 7 }).map((_, idx) => {
    const d = new Date(sevenDaysAgo);
    d.setDate(sevenDaysAgo.getDate() + idx);
    const key = d.toISOString().slice(0, 10);
    const matching = weeklyCompletions.filter(
      (c) => c.completedAt.toISOString().slice(0, 10) === key
    );
    return {
      day: d.toLocaleDateString("en-IN", { weekday: "short" }),
      minutes: matching.reduce((acc, m) => acc + m.durationMinutes, 0),
      sessions: matching.length,
    };
  });

  const stats = [
    {
      label: "Workouts Completed",
      value: String(totalCompleted),
      icon: CheckCircle2,
    },
    {
      label: "Total Minutes",
      value: `${totalMinutes} min`,
      icon: Clock,
    },
    {
      label: "Current Streak",
      value: `${streakDays} ${streakDays === 1 ? "day" : "days"}`,
      icon: Flame,
    },
    {
      label: "Membership",
      value: user.activeTier,
      icon: Crown,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#123D2C] sm:text-3xl">
            Welcome, {user.name.split(" ")[0]}
          </h1>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            href="/workouts"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#123D2C] px-4 text-sm font-semibold text-white hover:bg-[#1A523B]"
          >
            Start Workout
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.label} className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#5A675F]">{s.label}</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E6EFE9] text-[#123D2C]">
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 font-display text-2xl font-extrabold text-[#17211B]">
                {s.value}
              </p>
            </Card>
          );
        })}
      </div>

      {/* Weekly Activity Chart & Weekly Goal Summary */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="p-6 lg:col-span-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#123D2C]">
              Weekly Activity Summary
            </h2>
            <Badge variant="soft">
              {weeklyCompletions.length} / {weeklyTarget} target sessions
            </Badge>
          </div>
          <WeeklyProgressChart data={chartData} />
        </Card>

        <Card className="flex flex-col justify-between p-6 lg:col-span-4">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#123D2C]">
                Weekly Target
              </h2>
              <Trophy className="h-5 w-5 text-[#123D2C]" />
            </div>

            <div className="mt-5">
              <div className="flex items-baseline justify-between text-sm">
                <span className="font-semibold text-[#17211B]">
                  {weeklyCompletions.length} of {weeklyTarget} workouts
                </span>
                <span className="font-display font-bold text-[#123D2C]">
                  {weeklyProgressPct}%
                </span>
              </div>
              <div className="mt-2 h-3 overflow-hidden rounded-full bg-[#E6EFE9]">
                <div
                  className="h-full rounded-full bg-[#123D2C] transition-all"
                  style={{ width: `${weeklyProgressPct}%` }}
                />
              </div>
            </div>

            {goals.length > 0 ? (
              <div className="mt-6 space-y-3 border-t border-[#ECEFE9] pt-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#5A675F]">
                    Personal Goals
                  </span>
                  <Link
                    href="/dashboard/profile"
                    className="text-xs font-semibold text-[#123D2C] hover:underline"
                  >
                    Manage
                  </Link>
                </div>
                {goals.map((g) => (
                  <div
                    key={g.id}
                    className="rounded-xl bg-[#F7F9F5] px-3.5 py-2.5 text-xs"
                  >
                    <p className="font-semibold text-[#17211B]">{g.title}</p>
                    <p className="mt-0.5 text-[#5A675F]">
                      {g.currentValue} / {g.targetValue} {g.unit}
                    </p>
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          <Link
            href="/dashboard/membership"
            className="mt-6 inline-flex h-10 items-center justify-center rounded-xl bg-[#E6EFE9] text-xs font-bold text-[#123D2C] hover:bg-[#D7E6DC]"
          >
            Manage Membership ({user.activeTier})
          </Link>
        </Card>
      </div>

      {/* Upcoming Events & Recent Activities */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#123D2C]">
              Upcoming Community Events
            </h2>
            <Link
              href="/community"
              className="text-xs font-semibold text-[#123D2C] hover:underline"
            >
              Explore
            </Link>
          </div>

          {upcomingRegs.length === 0 ? (
            <div className="mt-6 rounded-xl bg-[#F7F9F5] p-6 text-center text-sm text-[#5A675F]">
              No upcoming bookings.{" "}
              <Link href="/community" className="font-semibold text-[#123D2C] underline">
                Browse events
              </Link>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {upcomingRegs.map((reg) => (
                <div
                  key={reg.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-[#ECEFE9] p-4"
                >
                  <div className="space-y-1">
                    <p className="font-display text-sm font-bold text-[#17211B]">
                      {reg.event.title}
                    </p>
                    <p className="flex items-center gap-1.5 text-xs text-[#5A675F]">
                      <Calendar className="h-3.5 w-3.5 text-[#123D2C]" />
                      {formatDateTime(reg.event.eventDate)}
                    </p>
                    <p className="flex items-center gap-1.5 text-xs text-[#5A675F]">
                      <MapPin className="h-3.5 w-3.5 text-[#123D2C]" />
                      {reg.event.locationName}, {reg.event.city}
                    </p>
                  </div>
                  <Badge variant="lime">Booked</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#123D2C]">
              Recent Activities
            </h2>
            <Link
              href="/dashboard/activity"
              className="text-xs font-semibold text-[#123D2C] hover:underline"
            >
              View all
            </Link>
          </div>

          {allCompletions.length === 0 ? (
            <div className="mt-6 rounded-xl bg-[#F7F9F5] p-6 text-center text-sm text-[#5A675F]">
              No completed workouts yet.
            </div>
          ) : (
            <div className="mt-4 divide-y divide-[#ECEFE9]">
              {allCompletions.slice(0, 5).map((item) => (
                <div key={item.id} className="flex items-center justify-between py-3">
                  <div>
                    <Link
                      href={`/workouts/${item.workout.slug}`}
                      className="text-sm font-semibold text-[#17211B] hover:text-[#123D2C]"
                    >
                      {item.workout.title}
                    </Link>
                    <p className="text-xs text-[#5A675F]">
                      {formatDate(item.completedAt)}
                    </p>
                  </div>
                  <Badge variant="soft">{item.durationMinutes} min</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Recommended Workouts */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#123D2C]">
            Recommended Workouts
          </h2>
          <Link
            href="/workouts"
            className="text-xs font-semibold text-[#123D2C] hover:underline"
          >
            All workouts
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-3">
          {recommendedWorkouts.map((w) => (
            <Link key={w.id} href={`/workouts/${w.slug}`} className="group">
              <Card className="overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-md">
                <div className="relative aspect-[16/10] bg-[#E6EFE9]">
                  <Image
                    src={w.thumbnailUrl}
                    alt={w.title}
                    fill
                    sizes="(max-width: 640px) 100vw, 33vw"
                    className="object-cover"
                  />
                  <div className="absolute left-3 top-3">
                    <Badge variant="forest">{w.level}</Badge>
                  </div>
                </div>
                <div className="p-4">
                  <p className="text-xs font-semibold text-[#246B4E]">{w.category.name}</p>
                  <p className="mt-1 font-display text-sm font-bold text-[#17211B] group-hover:text-[#123D2C]">
                    {w.title}
                  </p>
                  <p className="mt-2 text-xs text-[#5A675F]">{w.durationMinutes} min</p>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
