import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, Dumbbell, Flame, ShieldAlert, User } from "lucide-react";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { WorkoutActions } from "@/components/workouts/workout-actions";
import { getTierRank } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface InstructionStep {
  step: number;
  title: string;
  duration: string;
  cues: string;
}

export default async function WorkoutDetailPage(context: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await context.params;
  const [user, workout] = await Promise.all([
    getCurrentUser(),
    prisma.workout.findUnique({
      where: { slug, isPublished: true },
      include: { category: true },
    }),
  ]);

  if (!workout) notFound();

  const [fav, completionsCount] = user
    ? await Promise.all([
        prisma.favouriteWorkout.findUnique({
          where: { userId_workoutId: { userId: user.id, workoutId: workout.id } },
        }),
        prisma.workoutCompletion.count({
          where: { userId: user.id, workoutId: workout.id },
        }),
      ])
    : [null, 0];

  const canAccess =
    workout.requiredTier === "FREE" ||
    (user ? getTierRank(user.activeTier) >= getTierRank(workout.requiredTier) : false);

  const steps = Array.isArray(workout.instructions)
    ? (workout.instructions as unknown as InstructionStep[])
    : [];

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F9F5]">
      <Navbar user={user} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <Link
          href="/workouts"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#123D2C] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Workouts
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="soft">{workout.category.name}</Badge>
                <Badge variant="forest">{workout.level}</Badge>
                {workout.requiredTier !== "FREE" ? (
                  <Badge variant="lime">{workout.requiredTier}</Badge>
                ) : null}
              </div>
              <h1 className="font-display text-3xl font-bold text-[#123D2C] sm:text-4xl">
                {workout.title}
              </h1>
              <p className="text-base text-[#43524A]">{workout.summary}</p>
            </div>

            {/* Video / Cover */}
            <Card className="overflow-hidden">
              {canAccess && workout.videoUrl ? (
                <div className="aspect-video w-full bg-[#0B261B]">
                  <iframe
                    src={workout.videoUrl}
                    title={workout.title}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <div className="relative aspect-video w-full bg-[#123D2C]">
                  <Image
                    src={workout.thumbnailUrl}
                    alt={workout.title}
                    fill
                    className="object-cover opacity-90"
                  />
                </div>
              )}
            </Card>

            {/* Structured Instructions */}
            <Card className="p-6">
              <h2 className="font-display text-xl font-bold text-[#123D2C]">
                Exercise Sequence
              </h2>
              <ol className="mt-5 space-y-4">
                {steps.map((s) => (
                  <li
                    key={s.step}
                    className="flex gap-4 rounded-xl border border-[#E6ECE7] bg-[#FAFBF9] p-4"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#123D2C] font-display text-xs font-bold text-[#B7F36B]">
                      {String(s.step).padStart(2, "0")}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-display text-base font-bold text-[#17211B]">
                          {s.title}
                        </h3>
                        <span className="rounded-full bg-[#E6EFE9] px-2.5 py-0.5 text-xs font-semibold text-[#123D2C]">
                          {s.duration}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#4E5C54]">
                        {s.cues}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </Card>

            {/* Safety Guidance */}
            <Card className="border-amber-200 bg-amber-50/70 p-6">
              <div className="flex items-center gap-2 text-amber-950">
                <ShieldAlert className="h-5 w-5" />
                <h2 className="font-display text-lg font-bold">Safety Guidance</h2>
              </div>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-amber-950/90">
                {workout.safetyGuidance.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Card>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6 lg:col-span-4">
            <Card className="sticky top-24 space-y-6 p-6">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-[#F2F7F4] p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-[#5A675F]">
                    <Clock className="h-3.5 w-3.5 text-[#123D2C]" />
                    Duration
                  </div>
                  <p className="mt-1 font-display text-lg font-bold text-[#123D2C]">
                    {workout.durationMinutes} min
                  </p>
                </div>
                <div className="rounded-xl bg-[#F2F7F4] p-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-[#5A675F]">
                    <Flame className="h-3.5 w-3.5 text-[#123D2C]" />
                    Est. Burn
                  </div>
                  <p className="mt-1 font-display text-lg font-bold text-[#123D2C]">
                    ~{workout.caloriesEstimate} kcal
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 text-sm text-[#38463E]">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-[#123D2C]" />
                  <span>Coach: {workout.instructorName}</span>
                </div>
                <div className="flex items-start gap-2">
                  <Dumbbell className="mt-0.5 h-4 w-4 shrink-0 text-[#123D2C]" />
                  <span>Equipment: {workout.equipment.join(", ") || "None"}</span>
                </div>
              </div>

              <WorkoutActions
                slug={workout.slug}
                defaultDuration={workout.durationMinutes}
                initialFavourite={Boolean(fav)}
                initialCompletionsCount={completionsCount}
                isLoggedIn={Boolean(user)}
                canAccess={canAccess}
                requiredTier={workout.requiredTier}
              />
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
