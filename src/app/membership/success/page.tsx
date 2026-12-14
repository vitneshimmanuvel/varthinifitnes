import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Card } from "@/components/ui/card";

export default async function MembershipSuccessPage(context: {
  searchParams: Promise<{ orderId?: string; tier?: string }>;
}) {
  const [{ orderId, tier }, user] = await Promise.all([
    context.searchParams,
    getCurrentUser(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F9F5]">
      <Navbar user={user} />
      <main className="mx-auto flex w-full max-w-lg flex-1 items-center px-4 py-16">
        <Card className="w-full p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#B7F36B] text-[#123D2C]">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-bold text-[#123D2C]">
            Payment Verified
          </h1>
          <div className="mt-4 space-y-1 text-sm text-[#4E5C54]">
            {tier ? <p>Active Plan: FITROOT {tier}</p> : null}
            {orderId ? <p className="font-mono text-xs">Order: {orderId}</p> : null}
          </div>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/dashboard"
              className="inline-flex h-11 flex-1 items-center justify-center rounded-xl bg-[#123D2C] text-sm font-semibold text-white"
            >
              Open Dashboard
            </Link>
            <Link
              href="/workouts"
              className="inline-flex h-11 flex-1 items-center justify-center rounded-xl border border-[#CBD6CE] bg-white text-sm font-semibold text-[#123D2C]"
            >
              Start Workout
            </Link>
          </div>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
