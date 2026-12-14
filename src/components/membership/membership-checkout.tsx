"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, animate, useMotionValue, useTransform } from "framer-motion";
import { Check, Minus, ShieldCheck, Sparkles, X, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn, formatInr } from "@/lib/utils";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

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
}

type Cycle = "MONTHLY" | "YEARLY";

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

function AnimatedPrice({ value }: { value: number }) {
  const mv = useMotionValue(value);
  const text = useTransform(mv, (v) => formatInr(Math.round(v)));
  useEffect(() => {
    const controls = animate(mv, value, { duration: 0.6, ease: EASE });
    return () => controls.stop();
  }, [mv, value]);
  return <motion.span>{text}</motion.span>;
}

export function MembershipCheckout({ plans, currentTier, isLoggedIn }: Props) {
  const router = useRouter();
  const [billingCycle, setBillingCycle] = useState<Cycle>("MONTHLY");
  const [selected, setSelected] = useState<PlanItem | null>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !processing) setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, processing]);

  function choosePlan(plan: PlanItem) {
    setError(null);
    if (!isLoggedIn) {
      router.push(`/signup?plan=${plan.tier}`);
      return;
    }
    setSelected(plan);
  }

  async function confirmActivation() {
    if (!selected) return;
    setProcessing(true);
    setError(null);
    try {
      const res = await fetch("/api/subscriptions/activate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tier: selected.tier, billingCycle }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        reference?: string;
        tier?: string;
      };
      if (!res.ok) {
        setError(data.error || "Unable to activate this plan right now.");
        setSelected(null);
        return;
      }
      router.push(
        `/membership/success?ref=${encodeURIComponent(data.reference || "")}&tier=${selected.tier}`
      );
      router.refresh();
    } catch {
      setError("Network error. Please check your connection and try again.");
      setSelected(null);
    } finally {
      setProcessing(false);
    }
  }

  const selectedPrice = selected
    ? billingCycle === "YEARLY"
      ? selected.yearlyPriceInr
      : selected.monthlyPriceInr
    : 0;

  return (
    <div className="space-y-12">
      {/* Billing cycle switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="relative inline-flex items-center rounded-2xl border border-[#DDE5DF] bg-white p-1.5 shadow-sm">
          {(["MONTHLY", "YEARLY"] as const).map((cycle) => (
            <button
              key={cycle}
              type="button"
              onClick={() => setBillingCycle(cycle)}
              className={cn(
                "relative z-10 inline-flex items-center gap-2 rounded-xl px-5 py-2 text-sm font-semibold transition-colors duration-300",
                billingCycle === cycle ? "text-white" : "text-[#4E5C54] hover:text-[#123D2C]"
              )}
            >
              {billingCycle === cycle ? (
                <motion.span
                  layoutId="billing-pill"
                  className="absolute inset-0 -z-10 rounded-xl bg-[#123D2C]"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              ) : null}
              {cycle === "MONTHLY" ? "Monthly" : "Yearly"}
              {cycle === "YEARLY" ? (
                <span className="rounded-full bg-[#B7F36B] px-2 py-0.5 text-[11px] font-bold text-[#123D2C]">
                  Save 2 months
                </span>
              ) : null}
            </button>
          ))}
        </div>

        <div className="inline-flex items-center gap-2 rounded-full bg-[#E6EFE9] px-4 py-2 text-xs font-semibold text-[#123D2C]">
          <ShieldCheck className="h-4 w-4" />
          Instant activation • Cancel renewal anytime
        </div>
      </div>

      <AnimatePresence>
        {error ? (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-800"
          >
            <span>{error}</span>
            <button type="button" onClick={() => setError(null)} aria-label="Dismiss error">
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Pricing cards */}
      <motion.div
        initial="hidden"
        animate="show"
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.1 } } }}
        className="grid gap-6 lg:grid-cols-3"
      >
        {plans.map((plan) => {
          const price = billingCycle === "YEARLY" ? plan.yearlyPriceInr : plan.monthlyPriceInr;
          const isCurrent = currentTier === plan.tier;

          return (
            <motion.div
              key={plan.id}
              variants={{
                hidden: { opacity: 0, y: 28 },
                show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
              }}
              whileHover={{ y: -6 }}
              transition={{ type: "spring", stiffness: 300, damping: 24 }}
              className="h-full"
            >
              <Card
                className={cn(
                  "group relative flex h-full flex-col overflow-hidden p-7 transition-shadow duration-300 hover:shadow-xl",
                  plan.isHighlighted &&
                    "border-2 border-[#123D2C] bg-[#123D2C] text-white shadow-lg"
                )}
              >
                {plan.isHighlighted ? (
                  <div
                    aria-hidden
                    className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#B7F36B]/20 blur-3xl transition-transform duration-700 group-hover:scale-150"
                  />
                ) : null}

                <div className="relative flex items-center justify-between gap-2">
                  <h2 className="font-display text-xl font-bold uppercase tracking-wide">
                    {plan.name}
                  </h2>
                  {isCurrent ? (
                    <Badge variant="lime">Current Plan</Badge>
                  ) : plan.isHighlighted ? (
                    <Badge variant="lime">
                      <Sparkles className="mr-1 h-3 w-3" /> Popular
                    </Badge>
                  ) : null}
                </div>
                {plan.tagline ? (
                  <p
                    className={cn(
                      "relative mt-2 text-sm",
                      plan.isHighlighted ? "text-[#CBE0D3]" : "text-[#5A675F]"
                    )}
                  >
                    {plan.tagline}
                  </p>
                ) : null}

                <div className="relative mt-5 flex items-baseline gap-1">
                  <span className="font-display text-4xl font-extrabold tabular-nums">
                    <AnimatedPrice value={price} />
                  </span>
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={billingCycle}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2 }}
                      className={plan.isHighlighted ? "text-sm text-[#CBE0D3]" : "text-sm text-[#5A675F]"}
                    >
                      /{billingCycle === "YEARLY" ? "year" : "month"}
                    </motion.span>
                  </AnimatePresence>
                </div>

                <ul className="relative mt-6 flex-1 space-y-3 text-sm">
                  {plan.features.map((feat, i) => (
                    <motion.li
                      key={feat}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 + i * 0.05, duration: 0.4, ease: EASE }}
                      className="flex items-start gap-2.5"
                    >
                      <Check
                        className={cn(
                          "mt-0.5 h-4 w-4 shrink-0",
                          plan.isHighlighted ? "text-[#B7F36B]" : "text-[#123D2C]"
                        )}
                      />
                      <span className={plan.isHighlighted ? "text-[#E6EFE9]" : "text-[#38463E]"}>
                        {feat}
                      </span>
                    </motion.li>
                  ))}
                </ul>

                <div className="relative mt-8">
                  {plan.tier === "FREE" ? (
                    <Link
                      href={isLoggedIn ? "/dashboard" : "/signup"}
                      className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-[#E6EFE9] text-sm font-semibold text-[#123D2C] transition-all duration-300 hover:bg-[#D7E6DC] active:scale-[0.98]"
                    >
                      {isCurrent || (isLoggedIn && !currentTier) ? "Go to Dashboard" : "Start Free"}
                    </Link>
                  ) : (
                    <Button
                      type="button"
                      variant={plan.isHighlighted ? "lime" : "primary"}
                      disabled={isCurrent}
                      onClick={() => choosePlan(plan)}
                      className="w-full transition-transform active:scale-[0.98]"
                    >
                      {isCurrent ? "Current Active Plan" : `Choose ${plan.name}`}
                    </Button>
                  )}
                </div>
              </Card>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Comparison table */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        <Card className="overflow-hidden">
          <div className="border-b border-[#DDE5DF] px-6 py-5">
            <h2 className="font-display text-xl font-bold text-[#123D2C]">Plan Comparison</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#DDE5DF] bg-[#F7F9F5] text-xs font-bold uppercase tracking-wider text-[#4E5C54]">
                  <th className="px-6 py-3.5">Feature</th>
                  {plans.map((p) => (
                    <th key={p.id} className="px-6 py-3.5 text-center">
                      {p.name} ({formatInr(p.monthlyPriceInr)})
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEFE9]">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.label} className="transition-colors hover:bg-[#F7F9F5]">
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
      </motion.div>

      {/* Confirm activation modal */}
      <AnimatePresence>
        {selected ? (
          <motion.div
            key="confirm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B261B]/60 p-4 backdrop-blur-sm"
            onClick={() => !processing && setSelected(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
          >
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              transition={{ duration: 0.35, ease: EASE }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md"
            >
              <Card className="overflow-hidden shadow-2xl">
                <div className="relative flex items-center justify-between overflow-hidden bg-[#123D2C] px-6 py-5 text-white">
                  <div
                    aria-hidden
                    className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#B7F36B]/25 blur-2xl"
                  />
                  <div className="relative">
                    <p className="text-xs font-semibold uppercase tracking-widest text-[#B7F36B]">
                      Confirm your plan
                    </p>
                    <h3 id="confirm-title" className="mt-1 font-display text-xl font-extrabold">
                      FITROOT {selected.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    disabled={processing}
                    aria-label="Close"
                    className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white transition-colors hover:bg-white/20"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="space-y-5 p-6">
                  <div className="flex items-baseline justify-between rounded-xl bg-[#F7F9F5] px-4 py-4">
                    <div>
                      <p className="text-xs font-medium text-[#5A675F]">
                        {billingCycle === "YEARLY" ? "Yearly" : "Monthly"} billing
                      </p>
                      <p className="text-xs text-[#7E8C83]">
                        Renews every {billingCycle === "YEARLY" ? "365" : "30"} days
                      </p>
                    </div>
                    <p className="font-display text-3xl font-extrabold text-[#123D2C]">
                      {formatInr(selectedPrice)}
                    </p>
                  </div>

                  <ul className="space-y-2 text-sm text-[#38463E]">
                    {selected.features.slice(0, 4).map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#123D2C]" />
                        {f}
                      </li>
                    ))}
                  </ul>

                  <Button
                    type="button"
                    variant="lime"
                    loading={processing}
                    onClick={confirmActivation}
                    className="w-full"
                  >
                    <Zap className="mr-1.5 h-4 w-4" />
                    Activate {selected.name}
                  </Button>
                  <p className="text-center text-xs text-[#7E8C83]">
                    You can cancel renewal anytime from your dashboard.
                  </p>
                </div>
              </Card>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
