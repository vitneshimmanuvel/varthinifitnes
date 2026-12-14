"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export function BrandSplash() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const seen = sessionStorage.getItem("fitroot_splash_seen");
    if (seen) return;

    sessionStorage.setItem("fitroot_splash_seen", "1");
    setVisible(true);
    const timer = window.setTimeout(() => setVisible(false), 780);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          key="fitroot-splash"
          initial={{ opacity: 1 }}
          exit={{ y: "-100%", transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#123D2C] text-white"
          aria-hidden="true"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center gap-5"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#B7F36B] shadow-[0_12px_40px_rgba(183,243,107,0.3)]">
              <svg width="34" height="34" viewBox="0 0 28 28" fill="none">
                <motion.path
                  initial={{ pathLength: 0, opacity: 0.4 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.45, ease: "easeOut" }}
                  d="M7 22.5V8.5C7 6.84315 8.34315 5.5 10 5.5H21.5L18.5 9.5H11V13H18.5L15.8 16.8H11V22.5H7Z"
                  fill="#123D2C"
                />
                <motion.path
                  initial={{ opacity: 0, x: -4 }}
                  animate={{ opacity: 0.55, x: 0 }}
                  transition={{ delay: 0.2, duration: 0.3 }}
                  d="M15.8 22.5L21.5 14.5H24.5L18.8 22.5H15.8Z"
                  fill="#123D2C"
                />
              </svg>
            </div>
            <div className="flex items-baseline font-display text-2xl tracking-tight">
              <span className="font-extrabold text-white">FIT</span>
              <span className="font-semibold text-[#B7F36B]">ROOT</span>
            </div>
            <div className="h-[2px] w-36 overflow-hidden rounded-full bg-white/15">
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: "0%" }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                className="h-full w-full bg-[#B7F36B]"
              />
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export function BrandRouteLoader() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 py-16">
      <div className="relative flex flex-col items-center gap-5">
        <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-[#123D2C] shadow-[0_12px_32px_rgba(18,61,44,0.2)]">
          <span className="absolute inset-0 animate-ping rounded-2xl bg-[#B7F36B]/30 [animation-duration:1.6s]" />
          <svg width="26" height="26" viewBox="0 0 28 28" fill="none" className="relative z-10">
            <path
              d="M7 22.5V8.5C7 6.84315 8.34315 5.5 10 5.5H21.5L18.5 9.5H11V13H18.5L15.8 16.8H11V22.5H7Z"
              fill="#B7F36B"
            />
            <path
              d="M15.8 22.5L21.5 14.5H24.5L18.8 22.5H15.8Z"
              fill="#FFFFFF"
              fillOpacity="0.9"
            />
          </svg>
        </div>

        <div className="h-1 w-32 overflow-hidden rounded-full bg-[#DDE5DF]">
          <div className="fitroot-loader-bar h-full w-1/2 rounded-full bg-[#123D2C]" />
        </div>
      </div>
    </div>
  );
}
