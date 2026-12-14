import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Dumbbell,
  Flame,
  MapPin,
  Salad,
  Users,
  Sparkles,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { FaqAccordion, type FaqItem } from "@/components/marketing/faq-accordion";
import { formatDateTime, formatInr } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface TestimonialItem {
  name: string;
  city: string;
  plan: string;
  quote: string;
  isSample?: boolean;
}

export default async function HomePage() {
  const [user, workouts, events, memberships, siteContents] = await Promise.all([
    getCurrentUser(),
    prisma.workout.findMany({
      where: { isPublished: true },
      include: { category: true },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      take: 4,
    }),
    prisma.communityEvent.findMany({
      where: { isPublished: true, eventDate: { gte: new Date() } },
      orderBy: { eventDate: "asc" },
      take: 3,
    }),
    prisma.membership.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.siteContent.findMany({
      where: { key: { in: ["home_faqs", "sample_testimonials"] }, isActive: true },
    }),
  ]);

  const faqRecord = siteContents.find((c) => c.key === "home_faqs");
  const testimonialRecord = siteContents.find((c) => c.key === "sample_testimonials");

  const faqs: FaqItem[] = Array.isArray(faqRecord?.content)
    ? (faqRecord.content as unknown as FaqItem[])
    : [];

  const testimonials: TestimonialItem[] = Array.isArray(testimonialRecord?.content)
    ? (testimonialRecord.content as unknown as TestimonialItem[])
    : [];

  const faqJsonLd =
    faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: { "@type": "Answer", text: f.answer },
          })),
        }
      : null;

  const pillars = [
    {
      title: "FITROOT Digital",
      icon: Dumbbell,
      href: "/workouts",
      cta: "Browse Workouts",
      points: ["Guided home workouts", "Beginner to advanced tracks", "Streak & minute tracking"],
      image: "/images/workout-strength.jpg",
    },
    {
      title: "FITROOT Community",
      icon: Users,
      href: "/community",
      cta: "Explore Events",
      points: ["Morning walking clubs", "Weekend group sessions", "Verified seat booking"],
      image: "/images/community-walk.jpg",
    },
    {
      title: "FITROOT Nutrition",
      icon: Salad,
      href: "/nutrition",
      cta: "Read Guides",
      points: ["Balanced Indian meal ideas", "Practical hydration habits", "Qualified educator articles"],
      image: "/images/nutrition-indian.jpg",
    },
  ];

  const steps = [
    { num: "01", title: "Create your account", detail: "Sign up free in under 60 seconds." },
    { num: "02", title: "Choose your fitness plan", detail: "Start on Free, Digital (₹199), or Hybrid (₹399)." },
    { num: "03", title: "Start exercising", detail: "Follow guided home sessions or join a city meetup." },
    { num: "04", title: "Track your progress", detail: "Log completions, minutes, streaks, and goals." },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F9F5]">
      {faqJsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      ) : null}

      <Navbar user={user} />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="relative overflow-hidden border-b border-[#DDE5DF] bg-[#F7F9F5]">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
            <div className="animate-fade-up space-y-6 lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#CBE0D3] bg-[#E6EFE9] px-3.5 py-1.5 text-xs font-semibold text-[#123D2C]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Fitness that fits your life.</span>
              </div>

              <h1 className="font-display text-4xl font-extrabold tracking-tight text-[#123D2C] sm:text-5xl lg:text-[3.5rem] lg:leading-[1.06]">
                Your Fitness Journey Starts Here.
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-[#43524A] sm:text-lg">
                Build healthier habits with guided workouts, community motivation and practical nutrition education.
              </p>

              <div className="flex flex-col gap-3 pt-1 sm:flex-row">
                <Link
                  href={user ? "/dashboard" : "/signup"}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-[#123D2C] px-6 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#1A523B]"
                >
                  Start Your Journey
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/membership"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-[#BFCFC4] bg-white px-6 text-sm font-semibold text-[#123D2C] transition-colors hover:border-[#123D2C] hover:bg-[#F2F7F4]"
                >
                  Explore Memberships
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-4 border-t border-[#DDE5DF] pt-6">
                <div>
                  <p className="font-display text-2xl font-extrabold text-[#123D2C]">₹0</p>
                  <p className="text-xs font-medium text-[#5A675F]">Free Starter Tier</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-extrabold text-[#123D2C]">15–40m</p>
                  <p className="text-xs font-medium text-[#5A675F]">Home Routines</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-extrabold text-[#123D2C]">Hybrid</p>
                  <p className="text-xs font-medium text-[#5A675F]">Online + Offline</p>
                </div>
              </div>
            </div>

            <div className="relative lg:col-span-6">
              <div className="relative aspect-[16/11] overflow-hidden rounded-3xl border border-[#D4DFD7] bg-[#123D2C] shadow-xl">
                <Image
                  src="/images/hero-fitness.jpg"
                  alt="FITROOT members performing guided home strength and mobility training"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B261B]/80 via-[#0B261B]/25 to-transparent p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 rounded-2xl bg-white/95 px-4 py-2.5 backdrop-blur-sm">
                      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#B7F36B] text-[#123D2C]">
                        <Flame className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-xs font-bold text-[#123D2C]">Guided Home + Park Clubs</p>
                        <p className="text-[11px] font-medium text-[#5A675F]">Plans from ₹199/month</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* OUR THREE PILLARS */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <h2 className="font-display text-3xl font-bold text-[#123D2C] sm:text-4xl">
              Our Three Pillars
            </h2>
            <Badge variant="lime">Digital • Community • Nutrition</Badge>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <Card
                  key={pillar.title}
                  className="group flex flex-col overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#E6EFE9]">
                    <Image
                      src={pillar.image}
                      alt={pillar.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E6EFE9] text-[#123D2C]">
                        <Icon className="h-5 w-5" />
                      </span>
                      <h3 className="font-display text-xl font-bold text-[#17211B]">
                        {pillar.title}
                      </h3>
                    </div>
                    <ul className="mt-5 flex-1 space-y-2.5 text-sm text-[#43524A]">
                      {pillar.points.map((pt) => (
                        <li key={pt} className="flex items-center gap-2.5">
                          <Check className="h-4 w-4 shrink-0 text-[#123D2C]" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                    <Link
                      href={pillar.href}
                      className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#123D2C] hover:underline"
                    >
                      {pillar.cta}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>

        {/* HOW FITROOT WORKS */}
        <section className="border-y border-[#DDE5DF] bg-[#123D2C] text-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
            <h2 className="font-display text-3xl font-bold sm:text-4xl">
              How FITROOT Works
            </h2>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((step) => (
                <div
                  key={step.num}
                  className="rounded-2xl border border-white/15 bg-white/5 p-6 backdrop-blur-sm"
                >
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#B7F36B] font-display text-sm font-extrabold text-[#123D2C]">
                    {step.num}
                  </span>
                  <h3 className="mt-4 font-display text-lg font-bold text-white">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#CBE0D3]">
                    {step.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* POPULAR WORKOUT PROGRAMMES */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-3xl font-bold text-[#123D2C] sm:text-4xl">
              Popular Workout Programmes
            </h2>
            <Link
              href="/workouts"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#123D2C] hover:underline"
            >
              View all
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {workouts.map((workout) => (
              <Link key={workout.id} href={`/workouts/${workout.slug}`} className="group">
                <Card className="flex h-full flex-col overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-md">
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#E6EFE9]">
                    <Image
                      src={workout.thumbnailUrl}
                      alt={workout.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute left-3 top-3 flex gap-1.5">
                      <Badge variant="forest">{workout.level}</Badge>
                      {workout.requiredTier !== "FREE" ? (
                        <Badge variant="lime">{workout.requiredTier}</Badge>
                      ) : null}
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <span className="text-xs font-semibold uppercase tracking-wide text-[#246B4E]">
                      {workout.category.name}
                    </span>
                    <h3 className="mt-1.5 font-display text-base font-bold text-[#17211B] group-hover:text-[#123D2C]">
                      {workout.title}
                    </h3>
                    <div className="mt-auto flex items-center gap-4 pt-4 text-xs font-medium text-[#5A675F]">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {workout.durationMinutes} min
                      </span>
                      <span>{workout.equipment[0] || "No Equipment"}</span>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </section>

        {/* COMMUNITY EVENTS PREVIEW */}
        <section className="border-y border-[#DDE5DF] bg-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
            <div className="flex items-end justify-between gap-4">
              <h2 className="font-display text-3xl font-bold text-[#123D2C] sm:text-4xl">
                Upcoming Community Events
              </h2>
              <Link
                href="/community"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#123D2C] hover:underline"
              >
                All events
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {events.map((ev) => {
                const seatsLeft = Math.max(0, ev.capacity - ev.bookedSeats);
                return (
                  <Card key={ev.id} className="flex flex-col overflow-hidden">
                    <div className="relative aspect-[16/9] bg-[#E6EFE9]">
                      <Image
                        src={ev.imageUrl}
                        alt={ev.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover"
                      />
                      <div className="absolute left-3 top-3">
                        <Badge variant="lime">{seatsLeft} seats left</Badge>
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <span className="text-xs font-semibold uppercase tracking-wide text-[#246B4E]">
                        {ev.category.replace(/_/g, " ")}
                      </span>
                      <h3 className="mt-1 font-display text-lg font-bold text-[#17211B]">
                        {ev.title}
                      </h3>
                      <div className="mt-4 space-y-2 text-xs text-[#4E5C54]">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-3.5 w-3.5 text-[#123D2C]" />
                          <span>{formatDateTime(ev.eventDate)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-3.5 w-3.5 text-[#123D2C]" />
                          <span>
                            {ev.locationName}, {ev.city}
                          </span>
                        </div>
                      </div>
                      <Link
                        href="/community"
                        className="mt-5 inline-flex h-10 items-center justify-center rounded-xl bg-[#E6EFE9] text-sm font-semibold text-[#123D2C] transition-colors hover:bg-[#123D2C] hover:text-white"
                      >
                        View & Register
                      </Link>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* MEMBERSHIP PRICING */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <h2 className="font-display text-3xl font-bold text-[#123D2C] sm:text-4xl">
              Membership Pricing
            </h2>
            <Link
              href="/membership"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#123D2C] hover:underline"
            >
              Compare plans & yearly savings
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {memberships.map((plan) => (
              <Card
                key={plan.id}
                className={
                  plan.isHighlighted
                    ? "relative flex flex-col border-2 border-[#123D2C] bg-[#123D2C] p-7 text-white shadow-lg"
                    : "flex flex-col p-7"
                }
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-lg font-bold uppercase tracking-wide">
                    {plan.name}
                  </span>
                  {plan.isHighlighted ? <Badge variant="lime">Most Popular</Badge> : null}
                </div>

                <div className="mt-5 flex items-baseline gap-1">
                  <span className="font-display text-4xl font-extrabold">
                    {formatInr(plan.monthlyPriceInr)}
                  </span>
                  <span
                    className={
                      plan.isHighlighted ? "text-sm text-[#CBE0D3]" : "text-sm text-[#5A675F]"
                    }
                  >
                    /month
                  </span>
                </div>

                <ul className="mt-6 flex-1 space-y-3 text-sm">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5">
                      <Check
                        className={
                          plan.isHighlighted
                            ? "mt-0.5 h-4 w-4 shrink-0 text-[#B7F36B]"
                            : "mt-0.5 h-4 w-4 shrink-0 text-[#123D2C]"
                        }
                      />
                      <span className={plan.isHighlighted ? "text-[#E6EFE9]" : "text-[#38463E]"}>
                        {f}
                      </span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={plan.tier === "FREE" ? "/signup" : `/membership?plan=${plan.tier}`}
                  className={
                    plan.isHighlighted
                      ? "mt-8 inline-flex h-11 items-center justify-center rounded-xl bg-[#B7F36B] text-sm font-bold text-[#123D2C] hover:bg-[#A5EA4D]"
                      : "mt-8 inline-flex h-11 items-center justify-center rounded-xl bg-[#123D2C] text-sm font-semibold text-white hover:bg-[#1A523B]"
                  }
                >
                  {plan.tier === "FREE" ? "Start Free" : `Choose ${plan.name}`}
                </Link>
              </Card>
            ))}
          </div>
        </section>

        {/* SAMPLE TESTIMONIALS (CLEARLY LABELLED) */}
        <section className="border-y border-[#DDE5DF] bg-[#EFF5F1]">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-3xl font-bold text-[#123D2C]">
                Member Stories
              </h2>
              <Badge variant="amber">Sample Content — Development Preview</Badge>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {testimonials.map((t) => (
                <Card key={t.name} className="flex flex-col justify-between p-6">
                  <p className="text-sm leading-relaxed text-[#2C3A32]">“{t.quote}”</p>
                  <div className="mt-5 flex items-center justify-between border-t border-[#E6ECE7] pt-4">
                    <div>
                      <p className="font-display text-sm font-bold text-[#123D2C]">{t.name}</p>
                      <p className="text-xs text-[#5A675F]">
                        {t.city} • {t.plan}
                      </p>
                    </div>
                    <Badge variant="neutral">Sample</Badge>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <h2 className="font-display text-3xl font-bold text-[#123D2C] sm:text-4xl">
            Frequently Asked Questions
          </h2>
          <div className="mt-8">
            <FaqAccordion items={faqs} />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
