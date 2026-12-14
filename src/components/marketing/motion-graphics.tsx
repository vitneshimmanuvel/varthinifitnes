"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
} from "framer-motion";
import { ArrowRight, Dumbbell, Salad, Users } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Top viewport kinetic scroll progress bar.
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-50 h-[3px] origin-left bg-gradient-to-r from-[#123D2C] via-[#B7F36B] to-[#123D2C]"
    />
  );
}

interface TiltImageFrameProps {
  src: string;
  alt: string;
  aspectClassName?: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
  children?: React.ReactNode;
}

/**
 * High-standard 3D perspective pointer-tilt image frame with dynamic cursor-tracked
 * specular spotlight, kinetic image zoom, and animated bottom lime hairline.
 */
export function TiltImageFrame({
  src,
  alt,
  aspectClassName = "aspect-[4/3]",
  className,
  priority = false,
  sizes = "(max-width: 768px) 100vw, 50vw",
  children,
}: TiltImageFrameProps) {
  const ref = useRef<HTMLDivElement>(null);

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const spotX = useMotionValue(50);
  const spotY = useMotionValue(50);

  const rotateX = useSpring(rawRotateX, { stiffness: 260, damping: 24 });
  const rotateY = useSpring(rawRotateY, { stiffness: 260, damping: 24 });

  const spotlight = useMotionTemplate`radial-gradient(380px circle at ${spotX}% ${spotY}%, rgba(183, 243, 107, 0.24), transparent 68%)`;

  function handleMove(e: React.MouseEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rawRotateX.set((0.5 - py) * 9);
    rawRotateY.set((px - 0.5) * 9);
    spotX.set(px * 100);
    spotY.set(py * 100);
  }

  function handleLeave() {
    rawRotateX.set(0);
    rawRotateY.set(0);
    spotX.set(50);
    spotY.set(50);
  }

  return (
    <div style={{ perspective: 1100 }} className="w-full">
      <motion.div
        ref={ref}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className={cn(
          "group/tilt relative overflow-hidden rounded-[26px] bg-[#123D2C] ring-1 ring-inset ring-black/15 shadow-[0_18px_46px_-20px_rgba(11,38,27,0.38)] transition-shadow duration-500 hover:shadow-[0_30px_70px_-20px_rgba(11,38,27,0.52)]",
          aspectClassName,
          className
        )}
      >
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes={sizes}
          className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform group-hover/tilt:scale-[1.08]"
        />

        {/* Dynamic pointer-tracking lime spotlight */}
        <motion.div
          aria-hidden="true"
          style={{ background: spotlight }}
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/tilt:opacity-100"
        />

        {/* Deep cinematic bottom vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B261B]/85 via-[#0B261B]/15 to-transparent"
        />

        {/* Animated lime edge bar */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 bg-[#B7F36B] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/tilt:scale-x-100"
        />

        {children}
      </motion.div>
    </div>
  );
}

/**
 * Animated Athletic Motion-Graphic HUD: concentric progress rings + kinetic pulse waveform.
 */
export function AthleticPulseHud() {
  return (
    <motion.div
      animate={{ y: [0, -6, 0] }}
      transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut" }}
      className="flex items-center gap-3.5 rounded-2xl border border-white/15 bg-[#0D2E21]/90 px-4 py-3 text-white shadow-[0_18px_38px_-10px_rgba(0,0,0,0.45)] backdrop-blur-xl"
    >
      {/* Concentric animated SVG activity rings */}
      <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
        <svg width="48" height="48" viewBox="0 0 48 48" className="-rotate-90">
          <circle
            cx="24"
            cy="24"
            r="19"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="4"
            fill="none"
          />
          <motion.circle
            cx="24"
            cy="24"
            r="19"
            stroke="#B7F36B"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
            strokeDasharray="119.38"
            initial={{ strokeDashoffset: 119.38 }}
            animate={{ strokeDashoffset: 20 }}
            transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1], delay: 0.25 }}
          />
          <circle
            cx="24"
            cy="24"
            r="12.5"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="3.5"
            fill="none"
          />
          <motion.circle
            cx="24"
            cy="24"
            r="12.5"
            stroke="#FFFFFF"
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
            strokeDasharray="78.54"
            initial={{ strokeDashoffset: 78.54 }}
            animate={{ strokeDashoffset: 18 }}
            transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1], delay: 0.4 }}
          />
        </svg>
        <span className="absolute font-display text-[10px] font-extrabold text-[#B7F36B]">
          84%
        </span>
      </div>

      {/* Live kinetic pulse waveform SVG */}
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#B7F36B]" />
          <p className="font-display text-[11px] font-bold uppercase tracking-wider text-[#B7F36B]">
            Weekly Streak
          </p>
        </div>
        <div className="mt-1 flex items-center gap-2">
          <span className="font-display text-sm font-extrabold text-white">4 / 5 Days</span>
          <svg width="56" height="16" viewBox="0 0 56 16" fill="none" aria-hidden="true">
            <motion.path
              d="M1 9H12L16 3L21 14L26 6L30 9H40L44 4L48 12L51 9H55"
              stroke="#B7F36B"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0, opacity: 0.4 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 1.2, ease: "easeInOut" }}
            />
          </svg>
        </div>
      </div>
    </motion.div>
  );
}

/**
 * Interactive Kinetic Pillar Switcher — Cinema Dark-Forest Showcase with
 * spring pill indicator, image crossfade, and animated SVG orbital accents.
 */
const SHOWCASE_MODES = [
  {
    id: "digital",
    label: "Digital Studio",
    icon: Dumbbell,
    stat: "15–40 MIN",
    metric: "7 Categories • Beginner to Advanced",
    title: "Structured Home Training",
    image: "/images/workout-strength.jpg",
    href: "/workouts",
    cta: "Open Workout Library",
    highlights: [
      "Video-guided full body, strength, cardio & mobility",
      "Zero-jump apartment-friendly options",
      "Automatic minute & fitness streak tracking",
    ],
  },
  {
    id: "community",
    label: "Outdoor Clubs",
    icon: Users,
    stat: "LIVE SEATS",
    metric: "Walking Clubs • Weekend Sessions",
    title: "Real Offline Momentum",
    image: "/images/studio-group-energy.jpg",
    href: "/community",
    cta: "Reserve Community Seat",
    highlights: [
      "Morning park walking clubs across Indian cities",
      "Coach-led weekend outdoor strength sessions",
      "Instant seat confirmation with overbooking protection",
    ],
  },
  {
    id: "nutrition",
    label: "Indian Nutrition",
    icon: Salad,
    stat: "RD AUTHORED",
    metric: "Everyday Dal, Sabzi & Hydration",
    title: "Practical Everyday Eating",
    image: "/images/nutrition-indian.jpg",
    href: "/nutrition",
    cta: "Explore Nutrition Guides",
    highlights: [
      "Balanced everyday Indian thali plate templates",
      "Hydration checklists tailored for Indian climates",
      "Clear evidence-informed wellness education",
    ],
  },
];

export function InteractiveEcosystemShowcase() {
  const [activeId, setActiveId] = useState(SHOWCASE_MODES[0].id);
  const current = SHOWCASE_MODES.find((m) => m.id === activeId) ?? SHOWCASE_MODES[0];

  return (
    <section className="relative overflow-hidden bg-[#0D2E21] py-16 text-white sm:py-24">
      {/* Subtle architectural rotating SVG motion-graphic rings */}
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 600 600"
        animate={{ rotate: 360 }}
        transition={{ duration: 75, repeat: Infinity, ease: "linear" }}
        className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] opacity-[0.08]"
      >
        <circle cx="300" cy="300" r="260" stroke="#B7F36B" strokeWidth="1.5" strokeDasharray="8 12" fill="none" />
        <circle cx="300" cy="300" r="190" stroke="#FFFFFF" strokeWidth="1" strokeDasharray="4 10" fill="none" />
        <circle cx="300" cy="300" r="120" stroke="#B7F36B" strokeWidth="1" fill="none" />
      </motion.svg>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            One Ecosystem. Three Modes.
          </h2>

          {/* Spring-animated tab bar */}
          <div className="inline-flex w-full overflow-x-auto rounded-full border border-white/15 bg-white/[0.06] p-1.5 backdrop-blur-md sm:w-auto">
            {SHOWCASE_MODES.map((tab) => {
              const Icon = tab.icon;
              const isActive = tab.id === activeId;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveId(tab.id)}
                  className={cn(
                    "relative inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 py-2.5 text-xs font-bold transition-colors sm:flex-initial sm:px-5 sm:text-sm",
                    isActive ? "text-[#123D2C]" : "text-[#CBE0D3] hover:text-white"
                  )}
                >
                  {isActive ? (
                    <motion.span
                      layoutId="ecosystem-active-tab"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-[#B7F36B]"
                    />
                  ) : null}
                  <Icon className="relative z-10 h-4 w-4" />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Crossfade Content Grid */}
        <div className="mt-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              className="grid items-center gap-8 lg:grid-cols-12"
            >
              <div className="lg:col-span-7">
                <TiltImageFrame
                  src={current.image}
                  alt={current.title}
                  aspectClassName="aspect-[16/10]"
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="ring-white/15"
                >
                  <div className="absolute left-5 top-5 z-10 flex items-center gap-2">
                    <span className="rounded-full bg-[#B7F36B] px-3.5 py-1 font-display text-[11px] font-extrabold tracking-wider text-[#123D2C]">
                      {current.stat}
                    </span>
                    <span className="rounded-full bg-[#0D2E21]/80 px-3.5 py-1 text-xs font-semibold text-white backdrop-blur-md">
                      {current.metric}
                    </span>
                  </div>
                </TiltImageFrame>
              </div>

              <div className="space-y-6 lg:col-span-5">
                <h3 className="font-display text-3xl font-extrabold tracking-tight text-white">
                  {current.title}
                </h3>

                <ul className="space-y-3.5">
                  {current.highlights.map((item, idx) => (
                    <motion.li
                      key={item}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.08 * idx, duration: 0.35 }}
                      className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-sm text-[#DCECE2]"
                    >
                      <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#B7F36B]" />
                      <span>{item}</span>
                    </motion.li>
                  ))}
                </ul>

                <Link
                  href={current.href}
                  className="group inline-flex h-12 items-center gap-2.5 rounded-full bg-[#B7F36B] px-7 text-sm font-extrabold text-[#123D2C] shadow-[0_12px_30px_-10px_rgba(183,243,107,0.45)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#A6EB52]"
                >
                  <span>{current.cta}</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
