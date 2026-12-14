"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const EASE_EDITORIAL: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function Reveal({
  children,
  className,
  delay = 0,
  y = 22,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.65, delay, ease: EASE_EDITORIAL }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerGrid({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.12 }}
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: 0.08 } },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 20 },
        show: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.55, ease: EASE_EDITORIAL },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface ImageFrameProps {
  src: string;
  alt: string;
  aspectClassName?: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
  children?: React.ReactNode;
  overlayGradient?: boolean;
}

/**
 * High-craft editorial image wrapper with kinetic scale, directional light sheen,
 * inner architectural border ring, and smooth hover elevation.
 */
export function ImageFrame({
  src,
  alt,
  aspectClassName = "aspect-[16/10]",
  className,
  priority = false,
  sizes = "(max-width: 768px) 100vw, 50vw",
  children,
  overlayGradient = true,
}: ImageFrameProps) {
  return (
    <div
      className={cn(
        "group/img relative overflow-hidden rounded-[22px] bg-[#123D2C] ring-1 ring-inset ring-black/10 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:shadow-[0_22px_48px_-16px_rgba(18,61,44,0.32)]",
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
        className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform group-hover/img:scale-[1.07]"
      />

      {/* Directional gloss sweep on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-tr from-transparent via-white/20 to-transparent transition-transform duration-1000 ease-out group-hover/img:translate-x-full"
      />

      {/* Editorial deep-forest depth gradient */}
      {overlayGradient ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B261B]/80 via-[#0B261B]/15 to-transparent opacity-85 transition-opacity duration-500 group-hover/img:opacity-95"
        />
      ) : null}

      {/* Crisp animated lime accent hairline on bottom edge on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 bg-[#B7F36B] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/img:scale-x-100"
      />

      {children}
    </div>
  );
}

export function MarqueeStrip({ items }: { items: string[] }) {
  const repeated = [...items, ...items, ...items, ...items];
  return (
    <div className="overflow-hidden border-y border-[#1D4E3A] bg-[#123D2C] py-3.5 text-white select-none">
      <div className="fitroot-marquee flex w-max items-center gap-8">
        {repeated.map((label, idx) => (
          <div key={`${label}-${idx}`} className="flex items-center gap-8">
            <span className="font-display text-xs font-bold uppercase tracking-[0.2em] text-[#E6EFE9]">
              {label}
            </span>
            <span className="h-1.5 w-1.5 rotate-45 bg-[#B7F36B]" aria-hidden="true" />
          </div>
        ))}
      </div>
    </div>
  );
}
