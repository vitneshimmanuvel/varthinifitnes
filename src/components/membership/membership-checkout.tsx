"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import Script from "next/script";
import { useState } from "react";
import { Check, Minus, ShieldCheck, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn, formatInr } from "@/lib/utils";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (resp: { error?: { description?: string } }) => void) => void;
    };
  }
}

export interface PlanItem {
  id: string;
  tier: "FREE" | "DIGITAL" | "HYBRID";
  name: string;
  tagline: string;
  monthlyPriceInr: number;
  yearlyPriceInr: number;
  features: string[];
  isHighlighted: boolean;
}

interface Props {
  plans: PlanItem[];
  currentTier: string | null;
  isLoggedIn: boolean;
  razorpayReady: boolean;
}

const COMPARISON_ROWS = [
  { label: "Basic fitness content & beginner routines", free: true, digital: true, hybrid: true },
  { label: "Nutrition education articles", free: true, digital: true, hybrid: true },
  { label: "Full guided workout library & video player", free: false, digital: true, hybrid: true },
  { label: "Activity tracking, minutes & fitness streaks", free: false, digital: true, hybrid: true },
  { label: "Monthly workout challenges & history", free: "Limited", digital: true, hybrid: true },
  { label: "Open community walking clubs", free: true, digital: true, hybrid: true },
  { label: "Selected weekend community workouts", free: false, digital: false, hybrid: true },
  { label: "Live nutrition education sessions", free: false, digital: false, hybrid: true },
  { label: "Progress check-in support", free: false, digital: false, hybrid: true },
];

export function MembershipCheckout({
  plans,
  currentTier,
  isLoggedIn,
  razorpayReady,
}: Props) {
  const router = useRouter();
  const [billingCycle, setBillingCycle] = useState<"MONTHLY" | "YEARLY">("MONTHLY");
  const [loadingTier, setLoadingTier] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubscribe(tier: "DIGITAL" | "HYBRID") {
    setError(null);
    if (!isLoggedIn) {
      router.push(`/signup?plan=${tier}`);
      return;
    }

    setLoadingTier(tier);
    try {
      const res = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tier, billingCycle }),
      });

      const data = (await res.json()) as {
        error?: string;
        orderId?: string;
        amountPaise?: number;
        currency?: string;
        keyId?: string;
        planName?: string;
        prefill?: { name: string; email: string };
      };

      if (!res.ok || !data.orderId || !data.keyId) {
        setError(data.error || "Unable to start Razorpay checkout.");
        return;
      }

      if (!window.Razorpay) {
        setError("Razorpay checkout script failed to load. Please refresh and retry.");
        return;
      }

      const rzp = new window.Razorpay({
        key: data.keyId,
        amount: data.amountPaise,
        currency: data.currency || "INR",
        name: "FITROOT",
        description: data.planName,
        order_id: data.orderId,
        prefill: data.prefill,
        theme: { color: "#123D2C" },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await fetch("/api/payments/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            }),
          });

          if (verifyRes.ok) {
            router.push(
              `/membership/success?orderId=${encodeURIComponent(
                response.razorpay_order_id
              )}&tier=${tier}`
            );
          } else {
            router.push(
              `/membership/failure?reason=${encodeURIComponent(
                "Payment signature verification failed."
              )}`
            );
          }
        },
      });

      rzp.on("payment.failed", (resp) => {
        const msg = resp.error?.description || "Payment was cancelled or declined.";
        router.push(`/membership/failure?reason=${encodeURIComponent(msg)}`);
      });

      rzp.open();
    } catch {
      setError("Network error while creating checkout order.");
    } finally {
      setLoadingTier(null);
    }
  }

  return (
    <div className="space-y-12">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />

      {/* Billing Cycle Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex items-center rounded-2xl border border-[#DDE5DF] bg-white p-1.5">
          <button
            type="button"
            onClick={() => setBillingCycle("MONTHLY")}
            className={cn(
              "rounded-xl px-5 py-2 text-sm font-semibold transition-colors",
              billingCycle === "MONTHLY"
                ? "bg-[#123D2C] text-white"
                : "text-[#4E5C54] hover:text-[#123D2C]"
            )}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle("YEARLY")}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl px-5 py-2 text-sm font-semibold transition-colors",
              billingCycle === "YEARLY"
                ? "bg-[#123D2C] text-white"
                : "text-[#4E5C54] hover:text-[#123D2C]"
            )}
          >
            Yearly
            <span className="rounded-full bg-[#B7F36B] px-2 py-0.5 text-[11px] font-bold text-[#123D2C]">
              Save 2 months
            </span>
          </button>
        </div>

        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#123D2C]">
          <ShieldCheck className="h-4 w-4" />
          <span>Razorpay Verified Backend Activation</span>
        </div>
      </div>

      {!razorpayReady ? (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950 sm:text-sm">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <p>
            <strong>Razorpay Credentials Required:</strong> Live checkout is disabled until{" "}
            <code className="font-mono font-semibold">RAZORPAY_KEY_ID</code>,{" "}
            <code className="font-mono font-semibold">RAZORPAY_KEY_SECRET</code>,{" "}
            <code className="font-mono font-semibold">RAZORPAY_WEBHOOK_SECRET</code>, and{" "}
            <code className="font-mono font-semibold">NEXT_PUBLIC_RAZORPAY_KEY_ID</code> are set. Paid subscriptions are never activated without verified Razorpay payment confirmation.
          </p>
        </div>
      ) : null}

      {error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-800">
          {error}
        </div>
      ) : null}

      {/* Pricing Cards */}
      <div className="grid gap-6 lg:grid-cols-3">
        {plans.map((plan) => {
          const price =
            billingCycle === "YEARLY" ? plan.yearlyPriceInr : plan.monthlyPriceInr;
          const isCurrent = currentTier === plan.tier;

          return (
            <Card
              key={plan.id}
              className={cn(
                "flex flex-col p-7",
                plan.isHighlighted &&
                  "border-2 border-[#123D2C] bg-[#123D2C] text-white shadow-lg"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-xl font-bold uppercase tracking-wide">
                  {plan.name}
                </h2>
                {isCurrent ? (
                  <Badge variant="lime">Current Plan</Badge>
                ) : plan.isHighlighted ? (
                  <Badge variant="lime">Popular</Badge>
                ) : null}
              </div>

              <div className="mt-5 flex items-baseline gap-1">
                <span className="font-display text-4xl font-extrabold">
                  {formatInr(price)}
                </span>
                <span
                  className={
                    plan.isHighlighted ? "text-sm text-[#CBE0D3]" : "text-sm text-[#5A675F]"
                  }
                >
                  /{billingCycle === "YEARLY" ? "year" : "month"}
                </span>
              </div>

              <ul className="mt-6 flex-1 space-y-3 text-sm">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <Check
                      className={cn(
                        "mt-0.5 h-4 w-4 shrink-0",
                        plan.isHighlighted ? "text-[#B7F36B]" : "text-[#123D2C]"
                      )}
                    />
                    <span className={plan.isHighlighted ? "text-[#E6EFE9]" : "text-[#38463E]"}>
                      {feat}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-8">
                {plan.tier === "FREE" ? (
                  <Link
                    href={isLoggedIn ? "/dashboard" : "/signup"}
                    className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-[#E6EFE9] text-sm font-semibold text-[#123D2C] hover:bg-[#D7E6DC]"
                  >
                    {isCurrent ? "Active on Free Tier" : "Start Free"}
                  </Link>
                ) : (
                  <Button
                    type="button"
                    variant={plan.isHighlighted ? "lime" : "primary"}
                    loading={loadingTier === plan.tier}
                    disabled={isCurrent}
                    onClick={() => handleSubscribe(plan.tier as "DIGITAL" | "HYBRID")}
                    className="w-full"
                  >
                    {isCurrent ? "Current Active Plan" : `Subscribe to ${plan.name}`}
                  </Button>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Membership Comparison Table */}
      <Card className="overflow-hidden">
        <div className="border-b border-[#DDE5DF] px-6 py-5">
          <h2 className="font-display text-xl font-bold text-[#123D2C]">
            Plan Comparison
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#DDE5DF] bg-[#F7F9F5] text-xs font-bold uppercase tracking-wider text-[#4E5C54]">
                <th className="px-6 py-3.5">Feature</th>
                <th className="px-6 py-3.5 text-center">Free (₹0)</th>
                <th className="px-6 py-3.5 text-center">Digital (₹199)</th>
                <th className="px-6 py-3.5 text-center">Hybrid (₹399)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEFE9]">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.label}>
                  <td className="px-6 py-4 font-medium text-[#17211B]">{row.label}</td>
                  {[row.free, row.digital, row.hybrid].map((val, idx) => (
                    <td key={idx} className="px-6 py-4 text-center">
                      {val === true ? (
                        <Check className="mx-auto h-4 w-4 text-[#123D2C]" />
                      ) : val === false ? (
                        <Minus className="mx-auto h-4 w-4 text-[#B5C0B8]" />
                      ) : (
                        <span className="text-xs font-semibold text-[#4E5C54]">{val}</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
