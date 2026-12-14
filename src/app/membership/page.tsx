import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getRazorpayPaymentMode } from "@/lib/razorpay";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { MembershipCheckout } from "@/components/membership/membership-checkout";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Membership Plans",
  description:
    "Affordable FITROOT memberships starting at ₹0 (Free), ₹199/month (Digital), and ₹399/month (Hybrid) with Razorpay checkout.",
};

export default async function MembershipPage() {
  const [user, plans] = await Promise.all([
    getCurrentUser(),
    prisma.membership.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    }),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F9F5]">
      <Navbar user={user} />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-display text-3xl font-bold text-[#123D2C] sm:text-4xl">
            Membership Plans
          </h1>
          <span className="text-sm font-medium text-[#5A675F]">INR • Cancel anytime</span>
        </div>

        <MembershipCheckout
          plans={plans.map((p) => ({
            id: p.id,
            tier: p.tier,
            name: p.name,
            tagline: p.tagline,
            monthlyPriceInr: p.monthlyPriceInr,
            yearlyPriceInr: p.yearlyPriceInr,
            features: p.features,
            isHighlighted: p.isHighlighted,
          }))}
          currentTier={user?.activeTier ?? null}
          isLoggedIn={Boolean(user)}
          paymentMode={getRazorpayPaymentMode()}
        />
      </main>
      <Footer />
    </div>
  );
}
