"use client";

import { MotionConfig, motion } from "framer-motion";

/**
 * Re-mounts on every navigation, giving each route a soft fade-in.
 * Opacity only (no transform) so position:fixed navbars and modals keep working.
 * Respects the user's "reduce motion" OS preference.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </MotionConfig>
  );
}
