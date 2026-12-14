import Link from "next/link";
import { CheckCircle2, Clock } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardActivityPage() {
  const user = await requireUser();

  const completions = await prisma.workoutCompletion.findMany({
    where: { userId: user.id },
    include: {
      workout: {
        include: { category: true },
      },
    },
    orderBy: { completedAt: "desc" },
    take: 50,
  });

  const totalMinutes = completions.reduce((acc, c) => acc + c.durationMinutes, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-bold text-[#123D2C]">
          Activity History
        </h1>
        <div className="flex items-center gap-3">
          <Badge variant="soft">{completions.length} sessions</Badge>
          <Badge variant="lime">{totalMinutes} total min</Badge>
        </div>
      </div>

      {completions.length === 0 ? (
        <Card className="p-10 text-center">
          <p className="font-display text-lg font-bold text-[#123D2C]">
            No activity logged yet
          </p>
          <Link
            href="/workouts"
            className="mt-4 inline-flex h-10 items-center rounded-xl bg-[#123D2C] px-5 text-sm font-semibold text-white"
          >
            Explore Workouts
          </Link>
        </Card>
      ) : (
        <Card className="divide-y divide-[#ECEFE9]">
          {completions.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E6EFE9] text-[#123D2C]">
                  <CheckCircle2 className="h-4 w-4" />
                </span>
                <div>
                  <Link
                    href={`/workouts/${item.workout.slug}`}
                    className="font-display text-base font-bold text-[#17211B] hover:text-[#123D2C]"
                  >
                    {item.workout.title}
                  </Link>
                  <p className="text-xs text-[#5A675F]">
                    {item.workout.category.name} • {formatDateTime(item.completedAt)}
                  </p>
                  {item.notes ? (
                    <p className="mt-1.5 text-xs text-[#38463E]">{item.notes}</p>
                  ) : null}
                </div>
              </div>
              <div className="inline-flex items-center gap-1.5 self-start rounded-full bg-[#F2F7F4] px-3 py-1 text-xs font-semibold text-[#123D2C] sm:self-center">
                <Clock className="h-3.5 w-3.5" />
                {item.durationMinutes} min
              </div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
