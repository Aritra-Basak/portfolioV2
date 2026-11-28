"use client";

import React from "react";
import { MotionConfig } from "framer-motion";

// Respects the visitor's OS "reduce motion" setting for every framer-motion
// animation on the site (movement is skipped, simple fades are kept).
export default function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
