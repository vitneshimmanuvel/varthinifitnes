import { prisma } from "@/lib/db";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatDate, formatInr } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminSubscriptionsPage() {
  const [subscriptions, payments] = await Promise.all([
    prisma.subscription.findMany({
      include: {
        user: { select: { name: true, email: true } },
        membership: true,
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.payment.findMany({
      include: {
        user: { select: { name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-[#123D2C]">
        Subscriptions & Payments
      </h1>

      <Card className="overflow-hidden">
        <div className="border-b border-[#ECEFE9] px-6 py-4">
          <h2 className="font-display text-lg font-bold text-[#123D2C]">
            Subscriptions ({subscriptions.length})
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="bg-[#F7F9F5] text-xs font-bold uppercase text-[#5A675F]">
                <th className="px-6 py-3">Member</th>
                <th className="px-6 py-3">Plan</th>
                <th className="px-6 py-3">Cycle</th>
                <th className="px-6 py-3">Period End</th>
                <th className="px-6 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEFE9]">
              {subscriptions.map((s) => (
                <tr key={s.id}>
                  <td className="px-6 py-3.5">
                    <p className="font-semibold text-[#17211B]">{s.user.name}</p>
                    <p className="text-xs text-[#5A675F]">{s.user.email}</p>
                  </td>
                  <td className="px-6 py-3.5 font-semibold text-[#123D2C]">
                    {s.membership.name}
                  </td>
                  <td className="px-6 py-3.5 text-[#4E5C54]">{s.billingCycle}</td>
                  <td className="px-6 py-3.5 text-xs text-[#4E5C54]">
                    {formatDate(s.currentPeriodEnd)}
                  </td>
                  <td className="px-6 py-3.5">
                    <Badge variant={s.status === "ACTIVE" ? "lime" : "neutral"}>
                      {s.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="border-b border-[#ECEFE9] px-6 py-4">
          <h2 className="font-display text-lg font-bold text-[#123D2C]">
            Razorpay Payment Ledger ({payments.length})
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="bg-[#F7F9F5] text-xs font-bold uppercase text-[#5A675F]">
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3">Member</th>
                <th className="px-6 py-3">Amount</th>
                <th className="px-6 py-3">Order / Payment ID</th>
                <th className="px-6 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEFE9]">
              {payments.map((p) => (
                <tr key={p.id}>
                  <td className="px-6 py-3.5 text-xs text-[#5A675F]">
                    {formatDate(p.createdAt)}
                  </td>
                  <td className="px-6 py-3.5">
                    <p className="font-semibold text-[#17211B]">{p.user.name}</p>
                    <p className="text-xs text-[#5A675F]">{p.user.email}</p>
                  </td>
                  <td className="px-6 py-3.5 font-semibold text-[#123D2C]">
                    {formatInr(p.amountInr)}
                  </td>
                  <td className="px-6 py-3.5 font-mono text-xs text-[#5A675F]">
                    {p.razorpayPaymentId || p.razorpayOrderId}
                  </td>
                  <td className="px-6 py-3.5">
                    <Badge
                      variant={
                        p.status === "CAPTURED"
                          ? "lime"
                          : p.status === "FAILED"
                          ? "danger"
                          : "neutral"
                      }
                    >
                      {p.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
