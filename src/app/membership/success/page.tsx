import { getCurrentUser } from "@/lib/auth";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ActivationSuccess } from "@/components/membership/activation-success";

export const metadata = { title: "Plan Activated" };

export default async function MembershipSuccessPage(context: {
  searchParams: Promise<{ ref?: string; tier?: string }>;
}) {
  const [{ ref, tier }, user] = await Promise.all([context.searchParams, getCurrentUser()]);
  const safeTier = tier && ["DIGITAL", "HYBRID"].includes(tier) ? tier : undefined;

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F9F5]">
      <Navbar user={user} />
      <main className="mx-auto flex w-full max-w-lg flex-1 items-center px-4 py-16">
        <ActivationSuccess tier={safeTier} reference={ref?.slice(0, 32)} />
      </main>
      <Footer />
    </div>
  );
}
