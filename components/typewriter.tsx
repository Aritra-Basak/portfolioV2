"use client";

import React, { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

type TypewriterProps = {
  words: readonly string[];
  typingSpeed?: number;
  deletingSpeed?: number;
  pause?: number;
};

// Types each word out, pauses, deletes it, then moves on to the next one.
export default function Typewriter({
  words,
  typingSpeed = 75,
  deletingSpeed = 40,
  pause = 1600,
}: TypewriterProps) {
  const reduceMotion = useReducedMotion();
  const [wordIndex, setWordIndex] = useState(0);
  const [text, setText] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = words[wordIndex % words.length];

    // Reduced motion: swap whole words instead of typing letter by letter.
    if (reduceMotion) {
      setText(current);
      const t = setTimeout(() => setWordIndex((i) => i + 1), pause + 1000);
      return () => clearTimeout(t);
    }

    let delay = deleting ? deletingSpeed : typingSpeed;
    if (!deleting && text === current) delay = pause;
    if (deleting && text === "") delay = 300;

    const t = setTimeout(() => {
      if (!deleting && text === current) {
        setDeleting(true);
      } else if (deleting && text === "") {
        setDeleting(false);
        setWordIndex((i) => i + 1);
      } else {
        setText(
          deleting
            ? current.slice(0, text.length - 1)
            : current.slice(0, text.length + 1)
        );
      }
    }, delay);

    return () => clearTimeout(t);
  }, [text, deleting, wordIndex, words, typingSpeed, deletingSpeed, pause, reduceMotion]);

  return (
    <span aria-live="polite">
      <span className="bg-gradient-to-r from-gray-950 via-gray-700 to-gray-400 bg-clip-text text-transparent dark:from-white dark:via-gray-300 dark:to-gray-500">
        {text}
      </span>
      <span
        aria-hidden
        className="ml-0.5 inline-block w-[2px] h-[1.1em] translate-y-[0.15em] bg-gray-950 dark:bg-gray-50 animate-caret"
      />
    </span>
  );
}
