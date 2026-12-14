"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Check,
  Clock,
  Dumbbell,
  MapPin,
  Play,
  Quote,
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
import {
  AthleticPulseHud,
  InteractiveEcosystemShowcase,
  ScrollProgressBar,
  TiltImageFrame,
} from "@/components/marketing/motion-graphics";
import { FaqAccordion, type FaqItem } from "@/components/marketing/faq-accordion";
import { Magnetic, trackSpotlight } from "@/components/ui/hover-effects";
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

export function HomeExperience({
  isLoggedIn,
  workouts,
  events,
  memberships,
  testimonials,
  faqs,
}: HomeExperienceProps) {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  // Scroll-driven depth parallax for hero mosaic columns
  const primaryY = useTransform(heroScroll, [0, 1], [0, -34]);
  const secondaryY = useTransform(heroScroll, [0, 1], [0, 28]);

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
      <ScrollProgressBar />

      {/* =====================================================================
          HERO — PARALLAX 3D-TILT MOSAIC + ANIMATED ATHLETIC MOTION-GRAPHIC HUD
      ===================================================================== */}
      <section ref={heroRef} className="relative overflow-hidden bg-[#F7F9F5]">
        {/* Architectural grid backdrop + subtle kinetic lime ambient glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(18,61,44,0.038)_1px,transparent_1px),linear-gradient(to_bottom,rgba(18,61,44,0.038)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_75%_75%_at_50%_25%,#000_55%,transparent_100%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-10 h-[420px] w-[420px] rounded-full bg-[#B7F36B]/20 blur-[110px]"
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-10 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-20">
          {/* Left Editorial Copy (SSR-safe immediate visibility + CSS animate-fade-up) */}
          <div className="animate-fade-up space-y-6 lg:col-span-6">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-[#CBD8CE] bg-white px-4 py-1.5 shadow-[0_2px_10px_rgba(18,61,44,0.05)]">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#B7F36B] ring-4 ring-[#B7F36B]/35" />
              <span className="font-display text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#123D2C]">
                Fitness that fits your life.
              </span>
            </div>

            <h1 className="font-display text-[2.6rem] font-extrabold leading-[1.01] tracking-[-0.038em] text-[#123D2C] sm:text-5xl lg:text-[4rem]">
              Your Fitness Journey Starts{" "}
              <span className="relative inline-block">
                <span className="relative z-10">Here.</span>
                <motion.span
                  aria-hidden="true"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.75, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute bottom-1.5 left-0 -z-0 h-3 w-full origin-left rounded-sm bg-[#B7F36B]/80 sm:bottom-2 sm:h-4"
                />
              </span>
            </h1>

            <p className="max-w-lg text-base leading-relaxed text-[#425148] sm:text-lg">
              Build healthier habits with guided workouts, community motivation and practical nutrition education.
            </p>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row">
              <Magnetic>
              <Link
                href={isLoggedIn ? "/dashboard" : "/signup"}
                className="group inline-flex h-[54px] w-full items-center justify-center gap-2.5 rounded-full bg-[#123D2C] px-7 text-sm font-bold text-white shadow-[0_14px_30px_-10px_rgba(18,61,44,0.58)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#19503A] hover:shadow-[0_20px_40px_-10px_rgba(18,61,44,0.7)] active:scale-[0.98]"
              >
                Start Your Journey
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#B7F36B] text-[#123D2C] transition-transform duration-300 group-hover:translate-x-1">
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-rotate-45" />
                </span>
              </Link>
              </Magnetic>
              <Magnetic>
              <Link
                href="/membership"
                className="group inline-flex h-[54px] w-full items-center justify-center gap-2 rounded-full border border-[#C3D2C7] bg-white px-7 text-sm font-bold text-[#123D2C] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#123D2C] hover:bg-[#F2F7F4]"
              >
                <span className="fitroot-underline">Explore Memberships</span>
              </Link>
              </Magnetic>
            </div>

            <div className="grid grid-cols-3 gap-3 border-t border-[#DCE5DE] pt-6 sm:gap-5">
              {[
                { val: "₹0", label: "Starter Tier" },
                { val: "15–40m", label: "Home Sessions" },
                { val: "Hybrid", label: "Digital + Clubs" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  onMouseMove={trackSpotlight}
                  className="fitroot-card-interactive fitroot-spotlight group/stat relative overflow-hidden rounded-2xl border border-[#DFE8E1] bg-white px-3.5 py-3.5 sm:px-4"
                >
                  <span
                    aria-hidden
                    className="absolute bottom-0 left-0 h-1 w-full origin-left scale-x-0 bg-[#B7F36B] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/stat:scale-x-100"
                  />
                  <p className="font-display text-xl font-extrabold text-[#123D2C] sm:text-2xl">
                    {stat.val}
                  </p>
                  <p className="mt-0.5 text-[11px] font-semibold text-[#5A675F] sm:text-xs">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Scroll-Parallax 3D-Tilt Editorial Mosaic + Floating Athletic HUD */}
          <div className="relative grid grid-cols-12 gap-3.5 sm:gap-4 lg:col-span-6">
            <motion.div style={{ y: primaryY }} className="relative col-span-12 sm:col-span-8">
              <TiltImageFrame
                src="/images/hero-editorial-studio.jpg"
                alt="Guided strength and mobility training at FITROOT"
                aspectClassName="aspect-[4/3] sm:aspect-[4/4.7]"
                priority
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 66vw, 35vw"
              >
                <div className="absolute left-4 top-4 z-10">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-extrabold tracking-wide text-[#123D2C] backdrop-blur-md">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#123D2C]" />
                    DIGITAL + HYBRID
                  </span>
                </div>
                <div className="absolute inset-x-4 bottom-4 z-10 flex items-end justify-between gap-2 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/tilt:-translate-y-1">
                  <div>
                    <p className="font-display text-lg font-extrabold text-white">
                      Guided Home Strength
                    </p>
                    <p className="text-xs font-semibold text-[#B7F36B]">
                      From ₹199 / month
                    </p>
                  </div>
                  <Link
                    href="/workouts"
                    aria-label="Explore workouts"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#B7F36B] text-[#123D2C] shadow-md transition-transform duration-300 group-hover/tilt:scale-110"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </TiltImageFrame>

              {/* Floating Athletic Pulse Motion-Graphic HUD */}
              <div className="mt-3 sm:absolute sm:-left-6 sm:bottom-16 sm:z-20 sm:mt-0">
                <AthleticPulseHud />
              </div>
            </motion.div>

            <motion.div
              style={{ y: secondaryY }}
              className="col-span-12 grid grid-cols-2 gap-3.5 sm:col-span-4 sm:grid-cols-1 sm:gap-4"
            >
              <TiltImageFrame
                src="/images/hero-runner-portrait.jpg"
                alt="FITROOT sunrise park walking and running club"
                aspectClassName="aspect-[4/4.4] sm:aspect-[4/4.9]"
                sizes="(max-width: 640px) 50vw, 20vw"
              >
                <div className="absolute inset-x-3.5 bottom-3.5 z-10 transition-transform duration-500 group-hover/tilt:-translate-y-1">
                  <p className="text-[10px] font-extrabold uppercase tracking-widest text-[#B7F36B]">
                    Community
                  </p>
                  <p className="font-display text-sm font-bold text-white">
                    Walking Clubs
                  </p>
                </div>
              </TiltImageFrame>

              <TiltImageFrame
                src="/images/nutrition-indian.jpg"
                alt="Balanced Indian everyday nutrition guide"
                aspectClassName="aspect-[4/4.4] sm:aspect-[4/3.9]"
                sizes="(max-width: 640px) 50vw, 20vw"
              >
                <div className="absolute inset-x-3.5 bottom-3.5 z-10 transition-transform duration-500 group-hover/tilt:-translate-y-1">
                  <p className="text-[10px] font-extrabold uppercase tracking-widest text-[#B7F36B]">
                    Nutrition
                  </p>
                  <p className="font-display text-sm font-bold text-white">
                    Indian Thali
                  </p>
                </div>
              </TiltImageFrame>
            </motion.div>
          </div>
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
          INTERACTIVE ECOSYSTEM SHOWCASE (ACTION MOTION + CROSSFADE + SVG ORBIT)
      ===================================================================== */}
      <InteractiveEcosystemShowcase />

      {/* =====================================================================
          OUR THREE PILLARS — FULL-BLEED 3D-TILT IMAGE-WRAPPED CARDS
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
                  <TiltImageFrame
                    src={pillar.image}
                    alt={pillar.title}
                    aspectClassName="aspect-[16/12] md:aspect-[4/5]"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  >
                    <div className="absolute left-5 top-5 z-10 flex items-center gap-2">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/92 text-[#123D2C] backdrop-blur-md transition-transform duration-300 group-hover/tilt:scale-105">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="rounded-full bg-[#123D2C]/85 px-2.5 py-1 font-display text-[11px] font-extrabold text-[#B7F36B] backdrop-blur-sm">
                        {pillar.index}
                      </span>
                    </div>

                    <div className="absolute inset-x-5 bottom-5 z-10 flex flex-col justify-end text-white transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/tilt:-translate-y-1.5">
                      <h3 className="font-display text-2xl font-extrabold tracking-tight">
                        {pillar.title}
                      </h3>
                      <ul className="mt-3 space-y-1.5 text-xs font-medium text-[#E6EFE9]">
                        {pillar.points.map((pt) => (
                          <li key={pt} className="flex items-center gap-2">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#B7F36B]" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-4 inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#B7F36B]">
                        <span>{pillar.cta}</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/tilt:translate-x-1.5" />
                      </div>
                    </div>
                  </TiltImageFrame>
                </Link>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </section>

      {/* =====================================================================
          HOW FITROOT WORKS — KINETIC STEPS WITH ANIMATED CONNECTOR LINE
      ===================================================================== */}
      <section className="border-y border-[#DDE5DF] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <Reveal className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#123D2C] sm:text-4xl">
              How FITROOT Works
            </h2>
            <Badge variant="soft">4 Simple Steps</Badge>
          </Reveal>

          <div className="relative mt-10">
            {/* Animated horizontal SVG progress path on desktop */}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute left-0 right-0 top-12 hidden h-2 w-full lg:block"
              preserveAspectRatio="none"
              viewBox="0 0 1000 8"
            >
              <line x1="60" y1="4" x2="940" y2="4" stroke="#E2EAE4" strokeWidth="2" />
              <motion.line
                x1="60"
                y1="4"
                x2="940"
                y2="4"
                stroke="#123D2C"
                strokeWidth="2.5"
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
              />
            </svg>

            <StaggerGrid className="relative grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((step) => (
                <StaggerItem key={step.num}>
                  <Card
                    onMouseMove={trackSpotlight}
                    className="fitroot-card-interactive fitroot-spotlight group h-full rounded-3xl bg-[#F7F9F5] p-6 hover:bg-white"
                  >
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#123D2C] font-display text-sm font-extrabold text-[#B7F36B] shadow-sm transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-[360deg] group-hover:scale-110 group-hover:bg-[#B7F36B] group-hover:text-[#123D2C]">
                      {step.num}
                    </span>
                    <h3 className="mt-5 font-display text-lg font-bold text-[#17211B]">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#4E5C54]">
                      {step.detail}
                    </p>
                  </Card>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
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
            <span className="fitroot-underline">View all</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </Reveal>

        <StaggerGrid className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {workouts.map((workout) => (
            <StaggerItem key={workout.id}>
              <Link href={`/workouts/${workout.slug}`} className="group block h-full">
                <Card
                  onMouseMove={trackSpotlight}
                  className="fitroot-card-interactive fitroot-spotlight flex h-full flex-col overflow-hidden rounded-3xl p-2.5"
                >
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
              <span className="fitroot-underline">All events</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </Reveal>

          <StaggerGrid className="mt-9 grid gap-6 md:grid-cols-3">
            {events.map((ev) => {
              const seatsLeft = Math.max(0, ev.capacity - ev.bookedSeats);
              const fillPct = Math.min(100, Math.round((ev.bookedSeats / Math.max(1, ev.capacity)) * 100));
              return (
                <StaggerItem key={ev.id}>
                  <Card
                    onMouseMove={trackSpotlight}
                    className="fitroot-card-interactive fitroot-spotlight group flex h-full flex-col overflow-hidden rounded-3xl p-2.5"
                  >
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
                            className="h-full rounded-full bg-[#123D2C] transition-colors duration-500 group-hover:bg-[#9CE047]"
                            style={{ width: `${fillPct}%` }}
                          />
                        </div>
                      </div>

                      <Link
                        href="/community"
                        className="group/btn mt-5 inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#E6EFE9] text-sm font-semibold text-[#123D2C] transition-all duration-300 hover:bg-[#123D2C] hover:text-white active:scale-[0.98]"
                      >
                        View & Register
                        <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5" />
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
            <span className="fitroot-underline">Compare plans & yearly savings</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </Reveal>

        <StaggerGrid className="mt-10 grid gap-6 lg:grid-cols-3">
          {memberships.map((plan) => (
            <StaggerItem key={plan.id}>
              <Card
                onMouseMove={trackSpotlight}
                className={cn(
                  "fitroot-card-interactive fitroot-spotlight fitroot-sheen group flex h-full flex-col rounded-3xl p-7",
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
                    "relative z-10 mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-full text-sm font-bold transition-all duration-300 active:scale-[0.98]",
                    plan.isHighlighted
                      ? "bg-[#B7F36B] text-[#123D2C] hover:bg-[#A5EA4D]"
                      : "bg-[#123D2C] text-white hover:bg-[#1A523B]"
                  )}
                >
                  {plan.tier === "FREE" ? "Start Free" : `Choose ${plan.name}`}
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" />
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
                <Card
                  onMouseMove={trackSpotlight}
                  className="fitroot-card-interactive fitroot-spotlight group flex h-full flex-col justify-between rounded-3xl p-6"
                >
                  <div>
                    <Quote className="h-7 w-7 text-[#B7F36B] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-rotate-12 group-hover:scale-125 group-hover:text-[#123D2C]" />
                    <p className="mt-3 text-sm leading-relaxed text-[#24322A]">“{t.quote}”</p>
                  </div>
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
