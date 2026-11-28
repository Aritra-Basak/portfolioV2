"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import SectionHeading from "./section-heading";
import {
    VerticalTimeline,
    VerticalTimelineElement,
} from "react-vertical-timeline-component";
import "react-vertical-timeline-component/style.min.css";
import { experiencesData } from "@/lib/data";
import { useSectionInView } from "@/lib/hooks";
import { useTheme } from "@/context/theme-context";

export default function Experience() {
    const { ref } = useSectionInView("Experience");
    const { theme } = useTheme();

    // The timeline's line fills in as the user scrolls through the section.
    // It is drawn outside the library's markup (the library relies on
    // :first-child / :nth-child to lay out its cards) and runs from the centre
    // of the first icon to the centre of the last one, so it never hangs below
    // the final entry.
    const timelineRef = useRef<HTMLDivElement>(null);
    const [line, setLine] = useState<{ left: number; top: number; height: number } | null>(null);

    useEffect(() => {
        const wrapper = timelineRef.current;
        if (!wrapper) return;

        const measure = () => {
            const icons = wrapper.querySelectorAll<HTMLElement>(".vertical-timeline-element-icon");
            if (icons.length < 2) return setLine(null);
            const box = wrapper.getBoundingClientRect();
            const first = icons[0].getBoundingClientRect();
            const last = icons[icons.length - 1].getBoundingClientRect();
            const top = first.top + first.height / 2 - box.top;
            setLine({
                left: first.left + first.width / 2 - box.left,
                top,
                height: last.top + last.height / 2 - box.top - top,
            });
        };

        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(wrapper);
        return () => observer.disconnect();
    }, []);

    const { scrollYProgress } = useScroll({
        target: timelineRef,
        offset: ["start 75%", "end 60%"],
    });
    const smoothProgress = useSpring(scrollYProgress, { stiffness: 100, damping: 25 });
    const lineProgress = useTransform(smoothProgress, (v) => Math.min(Math.max(v, 0), 1));

    return (
        <section
            id="experience"
            ref={ref}
            className="scroll-mt-28 mb-28 sm:mb-40"
        >
            <SectionHeading>My Experiences 💼</SectionHeading>
            <div ref={timelineRef} className="relative">
            {line && (
                <>
                    {/* Grey track */}
                    <div
                        aria-hidden
                        className="pointer-events-none absolute w-1 -translate-x-1/2 rounded-full bg-gray-200 dark:bg-white/20"
                        style={{ left: line.left, top: line.top, height: line.height }}
                    />
                    {/* Gradient fill that grows with scroll */}
                    <motion.div
                        aria-hidden
                        className="pointer-events-none absolute w-1 -ml-0.5 origin-top rounded-full bg-gradient-to-b from-gray-300 via-gray-500 to-gray-900 dark:from-gray-700 dark:via-gray-400 dark:to-gray-100"
                        style={{ left: line.left, top: line.top, height: line.height, scaleY: lineProgress }}
                    />
                </>
            )}
            {/* The library's own full-height line is hidden; we draw ours above. */}
            <VerticalTimeline lineColor="transparent">
                {experiencesData.map((item, index) => (
                    <React.Fragment key={index}>
                        <VerticalTimelineElement
                             contentStyle={{
                                background:
                                    theme === "light"
                                        ? "#f5f5f5"
                                        : "rgba(255, 255, 255, 0.05)",
                                boxShadow: "none",
                                border:
                                    theme === "light"
                                        ? "1px solid rgba(0, 0, 0, 0.06)"
                                        : "1px solid rgba(255, 255, 255, 0.08)",
                                textAlign: "left",
                                padding: "1.3rem 2rem",
                            }}
                            contentArrowStyle={{
                                borderRight:
                                    theme === "light"
                                        ? "0.4rem solid #a3a3a3"
                                        : "0.4rem solid rgba(255, 255, 255, 0.5)",
                            }}
                            date={item.date}
                            icon={item.icon}
                            iconStyle={{
                                background:
                                    theme === "light"
                                        ? "white"
                                        : "#171717",
                                fontSize: "1.5rem",
                            }}
                        >
                            <h3 className="font-semibold capitalize">
                                {item.title}
                            </h3>
                            <p className="italic !mt-0">{item.location}</p>
                            <p className="!mt-1 !font-normal text-gray-700 dark:text-white/75">
                                {item.description}
                            </p>
                        </VerticalTimelineElement>
                    </React.Fragment>
                ))}
            </VerticalTimeline>
            </div>
        </section>
    );
}