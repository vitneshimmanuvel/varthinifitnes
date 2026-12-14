"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Dumbbell } from "lucide-react";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const DOTS = Array.from({ length: 14 }, (_, i) => i);

export function ActivationSuccess({ tier, reference }: { tier?: string; reference?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.6, ease: EASE }}
      className="relative w-full overflow-hidden rounded-3xl border border-[#DDE5DF] bg-white p-8 text-center shadow-xl sm:p-10"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {DOTS.map((i) => {
          const angle = (i / DOTS.length) * Math.PI * 2;
          return (
            <motion.span
              key={i}
              className="absolute left-1/2 top-[88px] h-2 w-2 rounded-full"
              style={{ background: i % 2 ? "#B7F36B" : "#123D2C" }}
              initial={{ x: 0, y: 0, opacity: 0, scale: 0 }}
              animate={{
                x: Math.cos(angle) * 140,
                y: Math.sin(angle) * 90,
                opacity: [0, 1, 0],
                scale: [0, 1.2, 0.6],
              }}
              transition={{ duration: 1.2, delay: 0.35, ease: "easeOut" }}
            />
          );
        })}
      </div>

      <motion.div
        initial={{ scale: 0, rotate: -30 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.15 }}
        className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#B7F36B] text-[#123D2C] shadow-lg"
      >
        <CheckCircle2 className="h-9 w-9" />
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35, duration: 0.5, ease: EASE }}
        className="mt-6 font-display text-3xl font-extrabold text-[#123D2C]"
      >
        You&apos;re all set!
      </motion.h1>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-3 space-y-1 text-sm text-[#4E5C54]"
      >
        <p>
          {tier ? (
            <>
              <strong className="text-[#123D2C]">FITROOT {tier}</strong> is now active on your account.
            </>
          ) : (
            "Your plan is now active."
          )}
        </p>
        {reference ? <p className="font-mono text-xs text-[#7E8C83]">Ref: {reference}</p> : null}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.65, duration: 0.5, ease: EASE }}
        className="mt-8 flex flex-col gap-3 sm:flex-row"
      >
        <Link
          href="/dashboard"
          className="group inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#123D2C] text-sm font-semibold text-white transition-all hover:bg-[#1A523B] active:scale-[0.98]"
        >
          Open Dashboard
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
        <Link
          href="/workouts"
          className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-[#CBD6CE] bg-white text-sm font-semibold text-[#123D2C] transition-all hover:border-[#123D2C] active:scale-[0.98]"
        >
          <Dumbbell className="h-4 w-4" />
          Start a Workout
        </Link>
      </motion.div>
    </motion.div>
  );
}
