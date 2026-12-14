"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Check,
  Clock,
  Dumbbell,
  MapPin,
  Play,
  Salad,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  ImageFrame,
  MarqueeStrip,
  Reveal,
  StaggerGrid,
  StaggerItem,
} from "@/components/ui/motion";
import { FaqAccordion, type FaqItem } from "@/components/marketing/faq-accordion";
import { cn, formatDateTime, formatInr } from "@/lib/utils";

export interface HomeWorkout {
  id: string;
  slug: string;
  title: string;
  level: string;
  requiredTier: string;
  durationMinutes: number;
  equipment: string[];
  thumbnailUrl: string;
  categoryName: string;
}

export interface HomeEvent {
  id: string;
  title: string;
  category: string;
  eventDate: string;
  locationName: string;
  city: string;
  capacity: number;
  bookedSeats: number;
  imageUrl: string;
}

export interface HomePlan {
  id: string;
  tier: string;
  name: string;
  monthlyPriceInr: number;
  features: string[];
  isHighlighted: boolean;
}

export interface HomeTestimonial {
  name: string;
  city: string;
  plan: string;
  quote: string;
}

interface HomeExperienceProps {
  isLoggedIn: boolean;
  workouts: HomeWorkout[];
  events: HomeEvent[];
  memberships: HomePlan[];
  testimonials: HomeTestimonial[];
  faqs: FaqItem[];
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function HomeExperience({
  isLoggedIn,
  workouts,
  events,
  memberships,
  testimonials,
  faqs,
}: HomeExperienceProps) {
  const pillars = [
    {
      index: "01",
      title: "FITROOT Digital",
      icon: Dumbbell,
      href: "/workouts",
      cta: "Browse Workouts",
      points: ["Guided home workouts", "Beginner to advanced tracks", "Streak & minute tracking"],
      image: "/images/workout-strength.jpg",
    },
    {
      index: "02",
      title: "FITROOT Community",
      icon: Users,
      href: "/community",
      cta: "Explore Events",
      points: ["Morning walking clubs", "Weekend group sessions", "Verified seat booking"],
      image: "/images/community-walk.jpg",
    },
    {
      index: "03",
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
    { num: "02", title: "Choose your fitness plan", detail: "Free (₹0), Digital (₹199), or Hybrid (₹399)." },
    { num: "03", title: "Start exercising", detail: "Guided home sessions or city meetups." },
    { num: "04", title: "Track your progress", detail: "Log completions, minutes, and streaks." },
  ];

  return (
    <main className="flex-1 pb-24 md:pb-0">
      {/* =====================================================================
          HERO — EDITORIAL ASYMMETRIC MOSAIC WITH KINETIC IMAGE WRAPPERS
      ===================================================================== */}
      <section className="relative overflow-hidden bg-[#F7F9F5]">
        {/* Subtle architectural grid backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(18,61,44,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(18,61,44,0.035)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_70%_70%_at_50%_30%,#000_55%,transparent_100%)]"
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-20">
          {/* Left Editorial Copy */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: EASE }}
            className="space-y-6 lg:col-span-6"
          >
            <div className="inline-flex items-center gap-2.5 rounded-full border border-[#CBD8CE] bg-white px-4 py-1.5 shadow-[0_1px_2px_rgba(18,61,44,0.04)]">
              <span className="h-2 w-2 rounded-full bg-[#B7F36B] ring-4 ring-[#B7F36B]/30" />
              <span className="font-display text-xs font-bold uppercase tracking-[0.14em] text-[#123D2C]">
                Fitness that fits your life.
              </span>
            </div>

            <h1 className="font-display text-[2.55rem] font-extrabold leading-[1.02] tracking-[-0.035em] text-[#123D2C] sm:text-5xl lg:text-[3.85rem]">
              Your Fitness Journey Starts{" "}
              <span className="relative inline-block">
                <span className="relative z-10">Here.</span>
                <span
                  aria-hidden="true"
                  className="absolute bottom-1.5 left-0 -z-0 h-3 w-full rounded-sm bg-[#B7F36B]/75 sm:bottom-2 sm:h-3.5"
                />
              </span>
            </h1>

            <p className="max-w-lg text-base leading-relaxed text-[#425148] sm:text-lg">
              Build healthier habits with guided workouts, community motivation and practical nutrition education.
            </p>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row">
              <Link
                href={isLoggedIn ? "/dashboard" : "/signup"}
                className="group inline-flex h-[52px] items-center justify-center gap-2.5 rounded-full bg-[#123D2C] px-7 text-sm font-semibold text-white shadow-[0_12px_28px_-10px_rgba(18,61,44,0.55)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#19503A] hover:shadow-[0_18px_36px_-10px_rgba(18,61,44,0.65)] active:scale-[0.98]"
              >
                Start Your Journey
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#B7F36B] text-[#123D2C] transition-transform duration-300 group-hover:translate-x-0.5">
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
              <Link
                href="/membership"
                className="inline-flex h-[52px] items-center justify-center gap-2 rounded-full border border-[#C3D2C7] bg-white px-7 text-sm font-semibold text-[#123D2C] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#123D2C] hover:bg-[#F2F7F4]"
              >
                Explore Memberships
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-3 border-t border-[#DCE5DE] pt-6 sm:gap-6">
              {[
                { val: "₹0", label: "Starter Tier" },
                { val: "15–40m", label: "Home Sessions" },
                { val: "Hybrid", label: "Digital + Clubs" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-[#E2EAE4] bg-white/80 px-3.5 py-3 transition-colors hover:border-[#123D2C]/25 sm:px-4"
                >
                  <p className="font-display text-xl font-extrabold text-[#123D2C] sm:text-2xl">
                    {stat.val}
                  </p>
                  <p className="mt-0.5 text-[11px] font-semibold text-[#5A675F] sm:text-xs">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right Sculpted 3-Image Editorial Bento Mosaic */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.12, ease: EASE }}
            className="grid grid-cols-12 gap-3.5 sm:gap-4 lg:col-span-6"
          >
            {/* Main Studio Editorial Hero Frame */}
            <div className="col-span-12 sm:col-span-8">
              <ImageFrame
                src="/images/hero-editorial-studio.jpg"
                alt="Guided strength and mobility training at FITROOT"
                aspectClassName="aspect-[4/3] sm:aspect-[4/4.6]"
                priority
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 66vw, 35vw"
              >
                <div className="absolute left-4 top-4 z-10">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold tracking-wide text-[#123D2C] backdrop-blur-md">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#123D2C]" />
                    DIGITAL + HYBRID
                  </span>
                </div>
                <div className="absolute inset-x-4 bottom-4 z-10 flex items-end justify-between gap-2 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/img:-translate-y-1">
                  <div>
                    <p className="font-display text-lg font-bold text-white">
                      Guided Home Strength
                    </p>
                    <p className="text-xs font-medium text-[#B7F36B]">
                      From ₹199 / month
                    </p>
                  </div>
                  <Link
                    href="/workouts"
                    aria-label="Explore workouts"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#B7F36B] text-[#123D2C] shadow-md transition-transform duration-300 group-hover/img:scale-110"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </ImageFrame>
            </div>

            {/* Companion Stacked Frames */}
            <div className="col-span-12 grid grid-cols-2 gap-3.5 sm:col-span-4 sm:grid-cols-1 sm:gap-4">
              <ImageFrame
                src="/images/hero-runner-portrait.jpg"
                alt="FITROOT sunrise park walking and running club"
                aspectClassName="aspect-[4/4.5] sm:aspect-[4/4.8]"
                sizes="(max-width: 640px) 50vw, 20vw"
              >
                <div className="absolute inset-x-3.5 bottom-3.5 z-10 transition-transform duration-500 group-hover/img:-translate-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#B7F36B]">
                    Community
                  </p>
                  <p className="font-display text-sm font-bold text-white">
                    Walking Clubs
                  </p>
                </div>
              </ImageFrame>

              <ImageFrame
                src="/images/nutrition-indian.jpg"
                alt="Balanced Indian everyday nutrition guide"
                aspectClassName="aspect-[4/4.5] sm:aspect-[4/3.8]"
                sizes="(max-width: 640px) 50vw, 20vw"
              >
                <div className="absolute inset-x-3.5 bottom-3.5 z-10 transition-transform duration-500 group-hover/img:-translate-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#B7F36B]">
                    Nutrition
                  </p>
                  <p className="font-display text-sm font-bold text-white">
                    Indian Thali
                  </p>
                </div>
              </ImageFrame>
            </div>
          </motion.div>
        </div>
      </section>

      {/* KINETIC MARQUEE RIBBON */}
      <MarqueeStrip
        items={[
          "GUIDED HOME WORKOUTS",
          "MORNING WALKING CLUBS",
          "PRACTICAL INDIAN NUTRITION",
          "STREAK & MINUTE TRACKING",
          "PLANS FROM ₹0 / MONTH",
          "HYBRID COMMUNITY ACCESS",
        ]}
      />

      {/* =====================================================================
          OUR THREE PILLARS — FULL-BLEED IMAGE-WRAPPED HOVER CARDS
      ===================================================================== */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#123D2C] sm:text-4xl">
            Our Three Pillars
          </h2>
          <Badge variant="lime">Digital • Community • Nutrition</Badge>
        </Reveal>

        <StaggerGrid className="mt-10 grid gap-6 md:grid-cols-3">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <StaggerItem key={pillar.title}>
                <Link href={pillar.href} className="block">
                  <ImageFrame
                    src={pillar.image}
                    alt={pillar.title}
                    aspectClassName="aspect-[16/12] md:aspect-[4/5]"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  >
                    <div className="absolute left-5 top-5 z-10 flex items-center gap-2">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/90 text-[#123D2C] backdrop-blur-md transition-transform duration-300 group-hover/img:scale-105">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="rounded-full bg-[#123D2C]/80 px-2.5 py-1 font-display text-[11px] font-bold text-[#B7F36B] backdrop-blur-sm">
                        {pillar.index}
                      </span>
                    </div>

                    <div className="absolute inset-x-5 bottom-5 z-10 flex flex-col justify-end text-white transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/img:-translate-y-1.5">
                      <h3 className="font-display text-2xl font-extrabold tracking-tight">
                        {pillar.title}
                      </h3>
                      <ul className="mt-3 space-y-1.5 text-xs font-medium text-[#E6EFE9]">
                        {pillar.points.map((pt) => (
                          <li key={pt} className="flex items-center gap-2">
                            <span className="h-1 w-1 rounded-full bg-[#B7F36B]" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-4 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#B7F36B]">
                        <span>{pillar.cta}</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/img:translate-x-1.5" />
                      </div>
                    </div>
                  </ImageFrame>
                </Link>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </section>

      {/* =====================================================================
          HOW FITROOT WORKS — ARCHITECTURAL DARK FOREST SPLIT
      ===================================================================== */}
      <section className="border-y border-[#1D4E3A] bg-[#123D2C] text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
          <Reveal className="space-y-6 lg:col-span-5">
            <Badge variant="lime">4 Simple Steps</Badge>
            <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              How FITROOT Works
            </h2>
            <ImageFrame
              src="/images/studio-group-energy.jpg"
              alt="FITROOT hybrid group conditioning pavilion"
              aspectClassName="aspect-[16/11]"
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="ring-white/15"
            >
              <div className="absolute bottom-4 left-4 z-10 rounded-full bg-[#123D2C]/85 px-3.5 py-1.5 text-xs font-semibold text-[#B7F36B] backdrop-blur-md">
                Online Routines + City Sessions
              </div>
            </ImageFrame>
          </Reveal>

          <StaggerGrid className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {steps.map((step) => (
              <StaggerItem key={step.num}>
                <div className="group h-full rounded-3xl border border-white/15 bg-white/[0.04] p-6 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#B7F36B]/60 hover:bg-white/[0.08]">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#B7F36B] font-display text-sm font-extrabold text-[#123D2C] transition-transform duration-300 group-hover:scale-105">
                    {step.num}
                  </span>
                  <h3 className="mt-5 font-display text-lg font-bold text-white">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#C7DDD0]">
                    {step.detail}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* =====================================================================
          POPULAR WORKOUT PROGRAMMES — IMAGE-WRAPPED MOTION GRID
      ===================================================================== */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <Reveal className="flex items-end justify-between gap-4">
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#123D2C] sm:text-4xl">
            Popular Workout Programmes
          </h2>
          <Link
            href="/workouts"
            className="group inline-flex items-center gap-1.5 text-sm font-bold text-[#123D2C]"
          >
            <span>View all</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </Reveal>

        <StaggerGrid className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {workouts.map((workout) => (
            <StaggerItem key={workout.id}>
              <Link href={`/workouts/${workout.slug}`} className="group block h-full">
                <Card className="fitroot-card-interactive flex h-full flex-col overflow-hidden rounded-3xl p-2.5">
                  <ImageFrame
                    src={workout.thumbnailUrl}
                    alt={workout.title}
                    aspectClassName="aspect-[16/11]"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="rounded-2xl"
                  >
                    <div className="absolute left-3 top-3 z-10 flex gap-1.5">
                      <Badge variant="forest">{workout.level}</Badge>
                      {workout.requiredTier !== "FREE" ? (
                        <Badge variant="lime">{workout.requiredTier}</Badge>
                      ) : null}
                    </div>
                    <div className="absolute bottom-3 right-3 z-10 flex h-9 w-9 translate-y-2 items-center justify-center rounded-full bg-[#B7F36B] text-[#123D2C] opacity-0 shadow-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                      <Play className="h-3.5 w-3.5 fill-current" />
                    </div>
                  </ImageFrame>

                  <div className="flex flex-1 flex-col px-2.5 pb-2.5 pt-4">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#246B4E]">
                      {workout.categoryName}
                    </span>
                    <h3 className="mt-1 font-display text-base font-bold text-[#17211B] transition-colors group-hover:text-[#123D2C]">
                      {workout.title}
                    </h3>
                    <div className="mt-auto flex items-center justify-between gap-2 pt-4 text-xs font-semibold text-[#5A675F]">
                      <span className="inline-flex items-center gap-1 text-[#123D2C]">
                        <Clock className="h-3.5 w-3.5" />
                        {workout.durationMinutes} min
                      </span>
                      <span className="truncate">{workout.equipment[0] || "No Equipment"}</span>
                    </div>
                  </div>
                </Card>
              </Link>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* =====================================================================
          COMMUNITY EVENTS PREVIEW — LIVE SEATS & KINETIC FRAMES
      ===================================================================== */}
      <section className="border-y border-[#DDE5DF] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <Reveal className="flex items-end justify-between gap-4">
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#123D2C] sm:text-4xl">
              Upcoming Community Events
            </h2>
            <Link
              href="/community"
              className="group inline-flex items-center gap-1.5 text-sm font-bold text-[#123D2C]"
            >
              <span>All events</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </Reveal>

          <StaggerGrid className="mt-9 grid gap-6 md:grid-cols-3">
            {events.map((ev) => {
              const seatsLeft = Math.max(0, ev.capacity - ev.bookedSeats);
              const fillPct = Math.min(100, Math.round((ev.bookedSeats / Math.max(1, ev.capacity)) * 100));
              return (
                <StaggerItem key={ev.id}>
                  <Card className="fitroot-card-interactive flex h-full flex-col overflow-hidden rounded-3xl p-2.5">
                    <ImageFrame
                      src={ev.imageUrl}
                      alt={ev.title}
                      aspectClassName="aspect-[16/10]"
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="rounded-2xl"
                    >
                      <div className="absolute left-3 top-3 z-10">
                        <Badge variant="lime">{seatsLeft} seats left</Badge>
                      </div>
                    </ImageFrame>

                    <div className="flex flex-1 flex-col px-2.5 pb-2.5 pt-4">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#246B4E]">
                        {ev.category.replace(/_/g, " ")}
                      </span>
                      <h3 className="mt-1 font-display text-lg font-bold text-[#17211B]">
                        {ev.title}
                      </h3>

                      <div className="mt-3.5 space-y-2 text-xs font-medium text-[#4E5C54]">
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

                      <div className="mt-4">
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E6EFE9]">
                          <div
                            className="h-full rounded-full bg-[#123D2C]"
                            style={{ width: `${fillPct}%` }}
                          />
                        </div>
                      </div>

                      <Link
                        href="/community"
                        className="mt-5 inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#E6EFE9] text-sm font-semibold text-[#123D2C] transition-colors hover:bg-[#123D2C] hover:text-white"
                      >
                        View & Register
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </Card>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </div>
      </section>

      {/* =====================================================================
          MEMBERSHIP PRICING
      ===================================================================== */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <Reveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#123D2C] sm:text-4xl">
            Membership Pricing
          </h2>
          <Link
            href="/membership"
            className="group inline-flex items-center gap-1.5 text-sm font-bold text-[#123D2C]"
          >
            <span>Compare plans & yearly savings</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </Reveal>

        <StaggerGrid className="mt-10 grid gap-6 lg:grid-cols-3">
          {memberships.map((plan) => (
            <StaggerItem key={plan.id}>
              <Card
                className={cn(
                  "fitroot-card-interactive flex h-full flex-col rounded-3xl p-7",
                  plan.isHighlighted
                    ? "border-2 border-[#123D2C] bg-[#123D2C] text-white shadow-xl"
                    : "bg-white"
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-lg font-extrabold uppercase tracking-wider">
                    {plan.name}
                  </span>
                  {plan.isHighlighted ? <Badge variant="lime">Most Popular</Badge> : null}
                </div>

                <div className="mt-5 flex items-baseline gap-1">
                  <span className="font-display text-4xl font-extrabold tracking-tight">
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
                  className={cn(
                    "mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-full text-sm font-bold transition-all",
                    plan.isHighlighted
                      ? "bg-[#B7F36B] text-[#123D2C] hover:bg-[#A5EA4D]"
                      : "bg-[#123D2C] text-white hover:bg-[#1A523B]"
                  )}
                >
                  {plan.tier === "FREE" ? "Start Free" : `Choose ${plan.name}`}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Card>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* =====================================================================
          SAMPLE TESTIMONIALS (CLEARLY LABELLED)
      ===================================================================== */}
      <section className="border-y border-[#DDE5DF] bg-[#EFF5F1]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <Reveal className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#123D2C]">
              Member Stories
            </h2>
            <Badge variant="amber">Sample Content — Development Preview</Badge>
          </Reveal>

          <StaggerGrid className="mt-8 grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <StaggerItem key={t.name}>
                <Card className="fitroot-card-interactive flex h-full flex-col justify-between rounded-3xl p-6">
                  <p className="text-sm leading-relaxed text-[#24322A]">“{t.quote}”</p>
                  <div className="mt-6 flex items-center justify-between border-t border-[#E6ECE7] pt-4">
                    <div>
                      <p className="font-display text-sm font-bold text-[#123D2C]">{t.name}</p>
                      <p className="text-xs text-[#5A675F]">
                        {t.city} • {t.plan}
                      </p>
                    </div>
                    <Badge variant="neutral">Sample</Badge>
                  </div>
                </Card>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* =====================================================================
          FAQ
      ===================================================================== */}
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <Reveal>
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#123D2C] sm:text-4xl">
            Frequently Asked Questions
          </h2>
          <div className="mt-8">
            <FaqAccordion items={faqs} />
          </div>
        </Reveal>
      </section>
    </main>
  );
}
