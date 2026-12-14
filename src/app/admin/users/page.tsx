import { prisma } from "@/lib/db";
import { AdminUserManager } from "@/components/admin/user-manager";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      emailVerified: true,
      createdAt: true,
      subscriptions: {
        where: { status: "ACTIVE", currentPeriodEnd: { gt: new Date() } },
        include: { membership: { select: { tier: true } } },
        take: 1,
      },
      _count: { select: { workoutCompletions: true, eventRegistrations: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <AdminUserManager
      initialUsers={users.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        isActive: u.isActive,
        emailVerified: u.emailVerified,
        createdAt: u.createdAt.toISOString(),
        activeTier: u.subscriptions[0]?.membership.tier ?? "FREE",
        completionsCount: u._count.workoutCompletions,
        eventsCount: u._count.eventRegistrations,
      }))}
    />
  );
}
