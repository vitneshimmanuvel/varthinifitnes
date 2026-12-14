"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import Script from "next/script";
import { useState } from "react";
import {
  Check,
  Minus,
  ShieldCheck,
  AlertCircle,
  CreditCard,
  Smartphone,
  Landmark,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn, formatInr } from "@/lib/utils";
import type { RazorpayMode } from "@/lib/razorpay";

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

interface DemoOrderState {
  orderId: string;
  amountInr: number;
  planName: string;
  tier: "DIGITAL" | "HYBRID";
  prefill: { name: string; email: string };
}

interface Props {
  plans: PlanItem[];
  currentTier: string | null;
  isLoggedIn: boolean;
  paymentMode: RazorpayMode;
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
  paymentMode,
}: Props) {
  const router = useRouter();
  const [billingCycle, setBillingCycle] = useState<"MONTHLY" | "YEARLY">("MONTHLY");
  const [loadingTier, setLoadingTier] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Demo Sandbox Modal state (only active when backend returns mode === "demo")
  const [demoOrder, setDemoOrder] = useState<DemoOrderState | null>(null);
  const [demoMethod, setDemoMethod] = useState<"UPI" | "CARD" | "NETBANKING">("UPI");
  const [demoProcessing, setDemoProcessing] = useState(false);

  async function verifyAndRedirect(payload: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
    tier: string;
  }) {
    const verifyRes = await fetch("/api/payments/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        razorpayOrderId: payload.razorpayOrderId,
        razorpayPaymentId: payload.razorpayPaymentId,
        razorpaySignature: payload.razorpaySignature,
      }),
    });

    if (verifyRes.ok) {
      router.push(
        `/membership/success?orderId=${encodeURIComponent(
          payload.razorpayOrderId
        )}&tier=${payload.tier}`
      );
      router.refresh();
    } else {
      router.push(
        `/membership/failure?reason=${encodeURIComponent(
          "Payment signature verification failed."
        )}`
      );
    }
  }

  async function handleDemoDecision(outcome: "success" | "failure") {
    if (!demoOrder) return;
    setDemoProcessing(true);
    setError(null);
    try {
      const authRes = await fetch("/api/payments/demo-authorize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: demoOrder.orderId,
          outcome,
          method: demoMethod,
        }),
      });
      const authData = (await authRes.json()) as {
        ok?: boolean;
        error?: string;
        reason?: string;
        razorpayOrderId?: string;
        razorpayPaymentId?: string;
        razorpaySignature?: string;
      };

      if (!authRes.ok) {
        setError(authData.error || "Demo checkout request failed.");
        setDemoOrder(null);
        return;
      }

      if (outcome === "failure" || !authData.ok) {
        setDemoOrder(null);
        router.push(
          `/membership/failure?reason=${encodeURIComponent(
            authData.reason || "Demo payment declined."
          )}`
        );
        return;
      }

      await verifyAndRedirect({
        razorpayOrderId: authData.razorpayOrderId!,
        razorpayPaymentId: authData.razorpayPaymentId!,
        razorpaySignature: authData.razorpaySignature!,
        tier: demoOrder.tier,
      });
      setDemoOrder(null);
    } catch {
      setError("Network error during demo verification.");
    } finally {
      setDemoProcessing(false);
    }
  }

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
        mode?: "live" | "demo";
        error?: string;
        orderId?: string;
        amountPaise?: number;
        amountInr?: number;
        currency?: string;
        keyId?: string;
        planName?: string;
        prefill?: { name: string; email: string };
      };

      if (!res.ok || !data.orderId) {
        setError(data.error || "Unable to start Razorpay checkout.");
        return;
      }

      if (data.mode === "demo") {
        setDemoOrder({
          orderId: data.orderId,
          amountInr: data.amountInr || 0,
          planName: data.planName || `FITROOT ${tier}`,
          tier,
          prefill: data.prefill || { name: "FITROOT Member", email: "" },
        });
        return;
      }

      if (!data.keyId || !window.Razorpay) {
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
          await verifyAndRedirect({
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
            tier,
          });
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
      {paymentMode === "live" ? (
        <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      ) : null}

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
          <span>
            {paymentMode === "demo"
              ? "Razorpay Demo Sandbox Active"
              : "Razorpay Verified Backend Activation"}
          </span>
        </div>
      </div>

      {paymentMode === "demo" ? (
        <div className="flex items-start gap-3 rounded-2xl border border-[#B7F36B] bg-[#F2F7F4] p-4 text-xs leading-relaxed text-[#123D2C] sm:text-sm">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" />
          <p>
            <strong>Razorpay Demo Sandbox Mode:</strong> Orders are created in PostgreSQL and verified with HMAC-SHA256 signatures with no real charge. Add{" "}
            <code className="font-mono font-semibold">RAZORPAY_KEY_ID</code> and{" "}
            <code className="font-mono font-semibold">RAZORPAY_KEY_SECRET</code> anytime to switch automatically to live Razorpay Checkout.
          </p>
        </div>
      ) : null}

      {paymentMode === "unconfigured" ? (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950 sm:text-sm">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <p>
            <strong>Razorpay Credentials Required:</strong> Set{" "}
            <code className="font-mono font-semibold">RAZORPAY_KEY_ID</code>,{" "}
            <code className="font-mono font-semibold">RAZORPAY_KEY_SECRET</code>,{" "}
            <code className="font-mono font-semibold">RAZORPAY_WEBHOOK_SECRET</code>, and{" "}
            <code className="font-mono font-semibold">NEXT_PUBLIC_RAZORPAY_KEY_ID</code> for live payments, or{" "}
            <code className="font-mono font-semibold">RAZORPAY_DEMO_MODE=true</code> for sandbox testing.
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

      {/* Razorpay Demo Sandbox Checkout Modal */}
      {demoOrder ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B261B]/60 p-4 backdrop-blur-xs">
          <Card className="w-full max-w-md overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between bg-[#123D2C] px-6 py-5 text-white">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display text-lg font-extrabold tracking-tight">
                    FITROOT
                  </span>
                  <Badge variant="lime">Demo Sandbox</Badge>
                </div>
                <p className="mt-1 text-xs text-[#CBE0D3]">{demoOrder.planName}</p>
              </div>
              <button
                type="button"
                onClick={() => setDemoOrder(null)}
                aria-label="Close checkout"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div className="flex items-baseline justify-between rounded-xl bg-[#F7F9F5] px-4 py-3.5">
                <div>
                  <p className="text-xs font-medium text-[#5A675F]">Payable Amount</p>
                  <p className="font-mono text-[11px] text-[#7E8C83]">{demoOrder.orderId}</p>
                </div>
                <p className="font-display text-2xl font-extrabold text-[#123D2C]">
                  {formatInr(demoOrder.amountInr)}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: "UPI" as const, label: "UPI", icon: Smartphone },
                  { id: "CARD" as const, label: "Card", icon: CreditCard },
                  { id: "NETBANKING" as const, label: "Netbanking", icon: Landmark },
                ].map((m) => {
                  const Icon = m.icon;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setDemoMethod(m.id)}
                      className={cn(
                        "flex flex-col items-center gap-1.5 rounded-xl border p-3 text-xs font-semibold transition-colors",
                        demoMethod === m.id
                          ? "border-[#123D2C] bg-[#E6EFE9] text-[#123D2C]"
                          : "border-[#DDE5DF] bg-white text-[#5A675F]"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      {m.label}
                    </button>
                  );
                })}
              </div>

              <div className="rounded-xl border border-[#E6ECE7] bg-[#FAFBF9] px-4 py-3 text-xs text-[#4E5C54]">
                <p className="font-semibold text-[#17211B]">{demoOrder.prefill.name}</p>
                <p>{demoOrder.prefill.email}</p>
              </div>

              <div className="space-y-2.5 pt-1">
                <Button
                  type="button"
                  variant="lime"
                  loading={demoProcessing}
                  onClick={() => handleDemoDecision("success")}
                  className="w-full"
                >
                  Pay {formatInr(demoOrder.amountInr)} (Demo {demoMethod})
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={demoProcessing}
                  onClick={() => handleDemoDecision("failure")}
                  className="w-full"
                >
                  Simulate Failed Payment
                </Button>
              </div>
            </div>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
