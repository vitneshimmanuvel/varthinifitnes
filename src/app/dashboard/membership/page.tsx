import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { MembershipManager } from "@/components/dashboard/membership-manager";

export const dynamic = "force-dynamic";

export default async function DashboardMembershipPage() {
  const user = await requireUser();

  const [subscriptions, payments] = await Promise.all([
    prisma.subscription.findMany({
      where: { userId: user.id },
      include: { membership: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.payment.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const active = subscriptions.find(
    (s) => s.status === "ACTIVE" && s.currentPeriodEnd > new Date()
  );

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-[#123D2C]">
        Membership & Billing
      </h1>
      <MembershipManager
        activeSub={
          active
            ? {
                id: active.id,
                tier: active.membership.tier,
                name: active.membership.name,
                billingCycle: active.billingCycle,
                autoRenew: active.autoRenew,
                currentPeriodStart: active.currentPeriodStart.toISOString(),
                currentPeriodEnd: active.currentPeriodEnd.toISOString(),
              }
            : null
        }
        subscriptions={subscriptions.map((s) => ({
          id: s.id,
          planName: s.membership.name,
          billingCycle: s.billingCycle,
          status: s.status,
          currentPeriodStart: s.currentPeriodStart.toISOString(),
          currentPeriodEnd: s.currentPeriodEnd.toISOString(),
        }))}
        payments={payments.map((p) => ({
          id: p.id,
          membershipTier: p.membershipTier,
          billingCycle: p.billingCycle,
          amountInr: p.amountInr,
          status: p.status,
          razorpayOrderId: p.razorpayOrderId,
          razorpayPaymentId: p.razorpayPaymentId,
          createdAt: p.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}
