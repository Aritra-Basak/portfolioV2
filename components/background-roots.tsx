"use client";

import React, { useEffect, useRef } from "react";
import { useTheme } from "@/context/theme-context";

// Plum-branch "roots" growing in from the edges of the screen, using the same
// algorithm as the background on antfu.me: every segment is up to 6px long
// and may fork into two branches, each turned by up to 15 degrees. A radial
// mask keeps the middle of the page clear, as on antfu.me.
//
// Two safeguards on top of antfu.me's version:
// - A root that dies out almost immediately is regrown from a new spot on the
//   same edge, so no side is left empty.
// - A root stops sprouting new branches after MAX_ROOT_SEGMENTS, so a rare
//   runaway root can't fill the page.
//
// Roots are white on the dark theme and black on the light theme, and are
// redrawn whenever the theme changes.

const R180 = Math.PI;
const R90 = Math.PI / 2;
const R15 = Math.PI / 12;
const FRAME_MS = 1000 / 41; // growth speed (antfu.me: 1000 / 40)
const SEGMENT = 10; // max length of one segment, in px (antfu.me: 6). Longer = roots reach further
const MIN_BRANCH = 50; // first segments of a root fork more often so it gets going
const BRANCH_RATE = 0.5; // chance of each fork after MIN_BRANCH
const MAX_ROOT_SEGMENTS = 5000; // per root; lower = smaller, sparser roots
const MIN_ROOT_SEGMENTS = 700; // a root that ends smaller than this is regrown
const MAX_REGROWS = 5;

type Root = {
  count: number; // segments drawn
  pending: number; // queued steps not yet drawn
  regrows: number;
  seed: () => void; // starts the root again from a random spot on its edge
};

export default function BackgroundRoots() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const color = theme === "dark" ? "rgba(255, 255, 255, 0.12)" : "rgba(0, 0, 0, 0.12)";

    let width = 0;
    let height = 0;
    let steps: Array<() => void> = [];
    let raf = 0;
    let lastTime = 0;

    const setup = () => {
      const dpr = window.devicePixelRatio || 1;
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const step = (x: number, y: number, rad: number, root: Root) => {
      const length = Math.random() * SEGMENT;
      root.count += 1;
      const nx = x + length * Math.cos(rad);
      const ny = y + length * Math.sin(rad);

      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(nx, ny);
      ctx.stroke();

      if (nx < -100 || nx > width + 100 || ny < -100 || ny > height + 100) return;

      const rate = root.count <= MIN_BRANCH ? 0.8 : BRANCH_RATE;
      const canGrow = root.count < MAX_ROOT_SEGMENTS;
      const rad1 = rad + Math.random() * R15;
      const rad2 = rad - Math.random() * R15;

      if (!canGrow) return;
      if (Math.random() < rate) queue(root, () => step(nx, ny, rad1, root));
      if (Math.random() < rate) queue(root, () => step(nx, ny, rad2, root));
    };

    const queue = (root: Root, fn: () => void) => {
      root.pending += 1;
      steps.push(() => {
        root.pending -= 1;
        fn();
        // That was the root's last live branch: regrow it if it died too small.
        if (root.pending === 0 && root.count < MIN_ROOT_SEGMENTS && root.regrows < MAX_REGROWS) {
          root.regrows += 1;
          root.count = 0;
          root.seed();
        }
      });
    };

    const tick = () => {
      const prev = steps;
      steps = [];
      prev.forEach((fn) => (Math.random() < 0.5 ? steps.push(fn) : fn()));
    };

    const frame = (time: number) => {
      if (time - lastTime >= FRAME_MS) {
        lastTime = time;
        tick();
      }
      if (steps.length) raf = requestAnimationFrame(frame);
    };

    const start = () => {
      cancelAnimationFrame(raf);
      setup();
      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = 1;
      ctx.strokeStyle = color;

      const middle = () => Math.random() * 0.6 + 0.2;
      // Top and bottom roots start towards the left or right side, never
      // above or below the centre column where the content is.
      const side = () => (Math.random() < 0.5 ? 0.05 : 0.7) + Math.random() * 0.25;
      // Each edge: where a root starts and which way it grows.
      const edges: Array<() => [number, number, number]> = [
        () => [side() * width, -5, R90], // top, grows down
        () => [side() * width, height + 5, -R90], // bottom, grows up
        () => [-5, middle() * height, 0], // left, grows right
        () => [width + 5, middle() * height, R180], // right, grows left
      ];
      steps = [];
      (width < 500 ? edges.slice(0, 2) : edges).forEach((edge) => {
        const root: Root = {
          count: 0,
          pending: 0,
          regrows: 0,
          seed: () => {
            const [x, y, rad] = edge();
            queue(root, () => step(x, y, rad, root));
          },
        };
        root.seed();
      });

      if (reduceMotion) {
        // Draw the finished roots at once instead of animating them.
        while (steps.length) tick();
      } else {
        raf = requestAnimationFrame(frame);
      }
    };

    start();

    // Regrow only when the width changes, so mobile URL-bar resizes don't restart it.
    let resizeTimer: ReturnType<typeof setTimeout>;
    let lastWidth = window.innerWidth;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (window.innerWidth === lastWidth) return;
        lastWidth = window.innerWidth;
        start();
      }, 200);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
    };
  }, [theme]);

  // Like antfu.me's mask (clear centre, fading in towards the edges), with a
  // larger fully clear area in the middle so it never looks crowded there.
  const mask = "radial-gradient(circle, transparent 25%, black)";

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10"
      style={{ maskImage: mask, WebkitMaskImage: mask }}
    />
  );
}
