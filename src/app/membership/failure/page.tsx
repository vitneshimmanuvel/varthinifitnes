import Link from "next/link";
import { XCircle } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Card } from "@/components/ui/card";

export default async function MembershipFailurePage(context: {
  searchParams: Promise<{ reason?: string }>;
}) {
  const [{ reason }, user] = await Promise.all([
    context.searchParams,
    getCurrentUser(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F9F5]">
      <Navbar user={user} />
      <main className="mx-auto flex w-full max-w-lg flex-1 items-center px-4 py-16">
        <Card className="w-full p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-700">
            <XCircle className="h-8 w-8" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-bold text-[#17211B]">
            Payment Not Completed
          </h1>
          {reason ? <p className="mt-3 text-sm text-[#4E5C54]">{reason}</p> : null}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/membership"
              className="inline-flex h-11 flex-1 items-center justify-center rounded-xl bg-[#123D2C] text-sm font-semibold text-white"
            >
              Try Again
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex h-11 flex-1 items-center justify-center rounded-xl border border-[#CBD6CE] bg-white text-sm font-semibold text-[#123D2C]"
            >
              Return to Dashboard
            </Link>
          </div>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
