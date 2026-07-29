"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

// Subtle fade + rise on every route's content, replacing the "instant snap"
// feel that made pages read like a mobile app rather than a web app.
export default function PageTransition({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] as const }}
    >
      {children}
    </motion.div>
  );
}
