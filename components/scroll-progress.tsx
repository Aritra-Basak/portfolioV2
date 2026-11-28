"use client";

import React from "react";
import { motion, useScroll, useSpring } from "framer-motion";

// Thin gradient bar fixed to the top of the page that fills as the user scrolls.
export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden
      className="fixed left-0 right-0 top-0 z-[1000] h-1 origin-left bg-gradient-to-r from-gray-300 via-gray-500 to-gray-900 dark:from-gray-700 dark:via-gray-400 dark:to-gray-100"
      style={{ scaleX }}
    />
  );
}
