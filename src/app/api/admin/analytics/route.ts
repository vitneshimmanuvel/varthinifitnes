import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { AuthError, requireAdmin } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    await requireAdmin();

    const { searchParams } = new URL(request.url);
    const range = searchParams.get("range") || "30d";
    const now = new Date();
    let startDate: Date | undefined;

    if (range === "7d") {
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (range === "30d") {
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    } else if (range === "90d") {
      startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    }

    const [
      totalUsers,
      newRegistrations,
      activeSubscriptions,
      capturedPayments,
      workoutCompletions,
      eventRegistrations,
      recentCompletions,
      recentUsers,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({
        where: startDate ? { createdAt: { gte: startDate } } : undefined,
      }),
      prisma.subscription.findMany({
        where: { status: "ACTIVE", currentPeriodEnd: { gt: now } },
        include: { membership: true },
      }),
      prisma.payment.findMany({
        where: {
          status: "CAPTURED",
          ...(startDate ? { createdAt: { gte: startDate } } : {}),
        },
        select: { amountInr: true, createdAt: true },
      }),
      prisma.workoutCompletion.count({
        where: startDate ? { completedAt: { gte: startDate } } : undefined,
      }),
      prisma.eventRegistration.count({
        where: {
          status: "REGISTERED",
          ...(startDate ? { registeredAt: { gte: startDate } } : {}),
        },
      }),
      prisma.workoutCompletion.findMany({
        where: { completedAt: { gte: new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000) } },
        select: { completedAt: true, durationMinutes: true },
      }),
      prisma.user.findMany({
        where: { createdAt: { gte: new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000) } },
        select: { createdAt: true },
      }),
    ]);

    const activePaidMembers = activeSubscriptions.filter(
      (s) => s.membership.tier !== "FREE"
    ).length;

    const mrrInr = activeSubscriptions.reduce((acc, sub) => {
      if (sub.membership.tier === "FREE") return acc;
      const monthlyEquivalent =
        sub.billingCycle === "YEARLY"
          ? Math.round(sub.membership.yearlyPriceInr / 12)
          : sub.membership.monthlyPriceInr;
      return acc + monthlyEquivalent;
    }, 0);

    const totalRevenueInr = capturedPayments.reduce((acc, p) => acc + p.amountInr, 0);
    const conversionRate =
      totalUsers > 0 ? Number(((activePaidMembers / totalUsers) * 100).toFixed(1)) : 0;

    // 7-day chart breakdown
    const chartSeries = Array.from({ length: 7 }).map((_, idx) => {
      const d = new Date(now);
      d.setDate(now.getDate() - (6 - idx));
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
      const completions = recentCompletions.filter(
        (c) => c.completedAt.toISOString().slice(0, 10) === key
      ).length;
      const signups = recentUsers.filter(
        (u) => u.createdAt.toISOString().slice(0, 10) === key
      ).length;
      return { date: label, completions, signups };
    });

    return NextResponse.json({
      range,
      kpis: {
        totalUsers,
        newRegistrations,
        activePaidMembers,
        mrrInr,
        totalRevenueInr,
        conversionRate,
        workoutCompletions,
        eventRegistrations,
      },
      chartSeries,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("Admin analytics error:", error);
    return NextResponse.json({ error: "Failed to load analytics" }, { status: 500 });
  }
}
