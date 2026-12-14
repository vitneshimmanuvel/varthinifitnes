import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { getCurrentUser } from "@/lib/auth";

export const metadata = {
  title: "Terms of Service",
};

export default async function TermsPage() {
  const user = await getCurrentUser();
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar user={user} />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-14 sm:px-6">
        <h1 className="font-display text-3xl font-bold text-[#123D2C]">Terms of Service</h1>
        <div className="mt-8 space-y-6 rounded-2xl border border-[#DDE5DF] bg-white p-6 text-sm leading-relaxed text-[#38463E] sm:p-8">
          <section className="space-y-2">
            <h2 className="font-display text-lg font-semibold text-[#17211B]">1. General Wellness Disclaimer</h2>
            <p>
              FITROOT provides guided exercise programmes, community activities, and general nutrition education. Content on FITROOT does not constitute medical advice, clinical diagnosis, or disease treatment. Consult a qualified physician before beginning any new exercise regimen.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="font-display text-lg font-semibold text-[#17211B]">2. Subscriptions & Billing</h2>
            <p>
              Paid memberships (Digital and Hybrid) activate only after verified Razorpay payment confirmation. You may cancel renewal at any time from your account dashboard; access continues until the end of the active billing period.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="font-display text-lg font-semibold text-[#17211B]">3. Community Conduct</h2>
            <p>
              Participants attending offline walking clubs and group sessions agree to follow host safety instructions and respect fellow members and public venues.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
