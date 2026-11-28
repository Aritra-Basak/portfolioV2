import { useActiveSectionContext } from "@/context/active-section-context";
import { useEffect } from "react";
import { useInView } from "react-intersection-observer";
import type { SectionName } from "./type";

export function useSectionInView(sectionName: SectionName) {
  // Tells us when the section is the one in the middle of the screen.
  // Shrinking the observer's root to a horizontal line across the middle of the
  // viewport (rootMargin -50% top & bottom) means a section is "in view" whenever
  // it crosses that line. Unlike a visibility-ratio threshold, this works for
  // sections of any height, including ones taller than the viewport.
  const { ref, inView } = useInView({
    rootMargin: "-50% 0px -50% 0px",
    threshold: 0,
  });
  const { setActiveSection, timeOfLastClick } = useActiveSectionContext();

  useEffect(() => {
    if (inView && Date.now() - timeOfLastClick > 1000) {
      setActiveSection(sectionName);
    }
  }, [inView, setActiveSection, timeOfLastClick, sectionName]);

  return {
    ref,
  };
}
