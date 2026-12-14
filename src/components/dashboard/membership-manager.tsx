"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatDate, formatInr } from "@/lib/utils";

interface ActiveSub {
  id: string;
  tier: string;
  name: string;
  billingCycle: string;
  autoRenew: boolean;
  currentPeriodStart: string;
  currentPeriodEnd: string;
}

interface SubHistory {
  id: string;
  planName: string;
  billingCycle: string;
  status: string;
  currentPeriodStart: string;
  currentPeriodEnd: string;
}

interface PaymentRow {
  id: string;
  membershipTier: string;
  billingCycle: string;
  amountInr: number;
  status: string;
  razorpayOrderId: string;
  razorpayPaymentId: string | null;
  createdAt: string;
}

export function MembershipManager({
  activeSub,
  subscriptions,
  payments,
}: {
  activeSub: ActiveSub | null;
  subscriptions: SubHistory[];
  payments: PaymentRow[];
}) {
  const router = useRouter();
  const [sub, setSub] = useState(activeSub);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function toggleAutoRenew(action: "cancel" | "resume") {
    if (!sub) return;
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch("/api/subscriptions/manage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, subscriptionId: sub.id }),
      });
      if (res.ok) {
        setSub((prev) => (prev ? { ...prev, autoRenew: action === "resume" } : prev));
        setMessage(
          action === "cancel"
            ? "Auto-renewal cancelled. Access stays active until period end."
            : "Auto-renewal resumed."
        );
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-xl font-bold text-[#123D2C]">
                {sub ? `FITROOT ${sub.name}` : "FITROOT Free"}
              </h2>
              <Badge variant={sub ? "lime" : "neutral"}>
                {sub ? sub.billingCycle : "FREE"}
              </Badge>
            </div>
            {sub ? (
              <p className="mt-2 text-sm text-[#4E5C54]">
                Active through {formatDate(sub.currentPeriodEnd)} • Auto-renew:{" "}
                <strong>{sub.autoRenew ? "On" : "Off"}</strong>
              </p>
            ) : (
              <p className="mt-2 text-sm text-[#4E5C54]">₹0 / month</p>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/membership"
              className="inline-flex h-10 items-center rounded-xl bg-[#123D2C] px-4 text-sm font-semibold text-white hover:bg-[#1A523B]"
            >
              {sub ? "Change Plan" : "Upgrade Plan"}
            </Link>
            {sub ? (
              sub.autoRenew ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  loading={loading}
                  onClick={() => toggleAutoRenew("cancel")}
                >
                  Cancel Renewal
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  loading={loading}
                  onClick={() => toggleAutoRenew("resume")}
                >
                  Resume Renewal
                </Button>
              )
            ) : null}
          </div>
        </div>

        {message ? (
          <div className="mt-4 rounded-xl bg-[#E6EFE9] px-4 py-2.5 text-xs font-semibold text-[#123D2C]">
            {message}
          </div>
        ) : null}
      </Card>

      {/* Subscription History */}
      <Card className="overflow-hidden">
        <div className="border-b border-[#ECEFE9] px-6 py-4">
          <h2 className="font-display text-lg font-bold text-[#123D2C]">
            Subscription History
          </h2>
        </div>
        {subscriptions.length === 0 ? (
          <div className="p-6 text-sm text-[#5A675F]">No paid subscriptions recorded.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-sm">
              <thead>
                <tr className="bg-[#F7F9F5] text-xs font-bold uppercase text-[#5A675F]">
                  <th className="px-6 py-3">Plan</th>
                  <th className="px-6 py-3">Cycle</th>
                  <th className="px-6 py-3">Period</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEFE9]">
                {subscriptions.map((s) => (
                  <tr key={s.id}>
                    <td className="px-6 py-3.5 font-semibold text-[#17211B]">{s.planName}</td>
                    <td className="px-6 py-3.5 text-[#4E5C54]">{s.billingCycle}</td>
                    <td className="px-6 py-3.5 text-xs text-[#4E5C54]">
                      {formatDate(s.currentPeriodStart)} – {formatDate(s.currentPeriodEnd)}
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
        )}
      </Card>

      {/* Payment History */}
      <Card className="overflow-hidden">
        <div className="border-b border-[#ECEFE9] px-6 py-4">
          <h2 className="font-display text-lg font-bold text-[#123D2C]">
            Payment History
          </h2>
        </div>
        {payments.length === 0 ? (
          <div className="p-6 text-sm text-[#5A675F]">No payments recorded yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="bg-[#F7F9F5] text-xs font-bold uppercase text-[#5A675F]">
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3">Plan</th>
                  <th className="px-6 py-3">Amount</th>
                  <th className="px-6 py-3">Reference</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEFE9]">
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td className="px-6 py-3.5 text-xs text-[#4E5C54]">
                      {formatDate(p.createdAt)}
                    </td>
                    <td className="px-6 py-3.5 font-semibold text-[#17211B]">
                      {p.membershipTier} ({p.billingCycle})
                    </td>
                    <td className="px-6 py-3.5 font-semibold text-[#123D2C]">
                      {formatInr(p.amountInr)}
                    </td>
                    <td className="px-6 py-3.5 font-mono text-xs text-[#5A675F]">
                      {p.razorpayOrderId}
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
                        {p.status === "CAPTURED" ? "PAID" : p.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
