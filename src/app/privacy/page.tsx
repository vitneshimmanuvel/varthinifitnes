import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { getCurrentUser } from "@/lib/auth";

export const metadata = {
  title: "Privacy Policy",
};

export default async function PrivacyPage() {
  const user = await getCurrentUser();
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar user={user} />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-14 sm:px-6">
        <h1 className="font-display text-3xl font-bold text-[#123D2C]">Privacy Policy</h1>
        <div className="mt-8 space-y-6 rounded-2xl border border-[#DDE5DF] bg-white p-6 text-sm leading-relaxed text-[#38463E] sm:p-8">
          <section className="space-y-2">
            <h2 className="font-display text-lg font-semibold text-[#17211B]">1. Data We Collect</h2>
            <p>
              FITROOT collects account registration details (name, email, hashed password), user-entered fitness preferences, workout completion records, community event registrations, and payment transaction references required to manage your membership.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="font-display text-lg font-semibold text-[#17211B]">2. How We Use Information</h2>
            <p>
              Your data powers workout progress tracking, community event seat confirmations, subscription billing via Razorpay, and essential account notifications. We never sell personal data to third parties.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="font-display text-lg font-semibold text-[#17211B]">3. Security & Retention</h2>
            <p>
              Passwords are stored using strong adaptive bcrypt hashing, sessions use HTTP-only cookies, and payment card or UPI credentials are handled directly by Razorpay without touching FITROOT servers.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="font-display text-lg font-semibold text-[#17211B]">4. Contact</h2>
            <p>For data access or deletion requests, email support@fitroot.in.</p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
