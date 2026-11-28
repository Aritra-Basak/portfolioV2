"use client";

import React, { useEffect, useRef, useState } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";

type CountUpProps = {
  to: number;
  decimals?: number;
  duration?: number;
};

// Counts from 0 up to `to` the first time it scrolls into view.
export default function CountUp({ to, decimals = 0, duration = 1.6 }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 1 });
  const reduceMotion = useReducedMotion();
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (reduceMotion) {
      setValue(to);
      return;
    }
    const controls = animate(0, to, {
      duration,
      ease: [0.16, 1, 0.3, 1], // fast start, gentle landing
      onUpdate: setValue,
    });
    return () => controls.stop();
  }, [inView, reduceMotion, to, duration]);

  const finalText = to.toFixed(decimals);

  return (
    <span ref={ref} className="tabular-nums">
      {/* Screen readers and search engines get the real number straight away */}
      <span className="sr-only">{finalText}</span>
      <span aria-hidden>{value.toFixed(decimals)}</span>
    </span>
  );
}
