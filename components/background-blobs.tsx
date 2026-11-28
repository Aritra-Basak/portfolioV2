"use client";

import React from "react";
import { motion } from "framer-motion";

// The soft pink/purple glow behind the page, slowly drifting and breathing.
// The wrapper clips horizontally so the moving blobs never cause a sideways scrollbar.
export default function BackgroundBlobs() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 overflow-x-clip"
    >
      <motion.div
        className="bg-[#fbe2e3] absolute top-[-6rem] right-[11rem] h-[31.25rem] w-[31.25rem] rounded-full blur-[10rem] will-change-transform sm:w-[68.75rem] dark:bg-[#946263]"
        animate={{
          x: [0, -80, 40, 0],
          y: [0, 60, -30, 0],
          scale: [1, 1.12, 0.95, 1],
        }}
        transition={{ duration: 26, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="bg-[#dbd7fb] absolute top-[-1rem] left-[-35rem] h-[31.25rem] w-[50rem] rounded-full blur-[10rem] will-change-transform sm:w-[68.75rem] md:left-[-33rem] lg:left-[-28rem] xl:left-[-15rem] 2xl:left-[-5rem] dark:bg-[#676394]"
        animate={{
          x: [0, 90, -40, 0],
          y: [0, -40, 50, 0],
          scale: [1, 0.92, 1.1, 1],
        }}
        transition={{ duration: 32, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}
