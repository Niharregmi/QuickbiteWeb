"use client";

import { motion } from "framer-motion";
import type { ReactNode, MouseEventHandler } from "react";

// Consistent hover-lift + tap-press micro-interaction for clickable cards
// across the app (restaurant cards, menu-item cards, etc.) -- one of the
// small touches that makes the app feel like a designed web product rather
// than a flat mobile list.
export default function HoverCard({
  children,
  className,
  onClick,
}: {
  children: ReactNode;
  className?: string;
  onClick?: MouseEventHandler;
}) {
  return (
    <motion.div
      whileHover={{ y: -4, boxShadow: "0 12px 24px rgba(43,33,24,0.08)" }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className={className}
      onClick={onClick}
    >
      {children}
    </motion.div>
  );
}
