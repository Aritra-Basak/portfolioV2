"use client";

import React from "react";
import { motion } from "framer-motion";

//defining the data type of the props that will be passed as children to the SectionHeading Component
type SectionHeadingProps = {
    children: React.ReactNode;
};

const wordVariants = {
    hidden: { opacity: 0, y: "0.6em", rotate: 4 },
    visible: (i: number) => ({
        opacity: 1,
        y: 0,
        rotate: 0,
        transition: { delay: i * 0.08, type: "spring", stiffness: 260, damping: 22 },
    }),
};

// Heading whose words rise in one after another, followed by a gradient
// underline that draws itself, the first time it scrolls into view.
export default function SectionHeading({ children }: SectionHeadingProps) {
    const words = typeof children === "string" ? children.split(" ") : null;
    const wordCount = words?.length ?? 1;

    return (
        <motion.h2
            className="mb-6 text-center unbounded"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.6 }}
        >
            {words ? (
                <span className="sr-only">{children}</span>
            ) : null}
            <span aria-hidden={words ? true : undefined}>
                {words
                    ? words.map((word, i) => (
                          <React.Fragment key={i}>
                              <motion.span
                                  className="inline-block"
                                  variants={wordVariants}
                                  custom={i}
                              >
                                  {word}
                              </motion.span>
                              {i < words.length - 1 ? " " : null}
                          </React.Fragment>
                      ))
                    : children}
            </span>
            <motion.span
                aria-hidden
                className="mx-auto mt-3 block h-1 w-24 origin-center rounded-full bg-gradient-to-r from-gray-300 via-gray-500 to-gray-900 dark:from-gray-700 dark:via-gray-400 dark:to-gray-100"
                variants={{
                    hidden: { scaleX: 0, opacity: 0 },
                    visible: {
                        scaleX: 1,
                        opacity: 1,
                        transition: { delay: wordCount * 0.08 + 0.1, duration: 0.5, ease: "easeOut" },
                    },
                }}
            />
        </motion.h2>
    );
}
