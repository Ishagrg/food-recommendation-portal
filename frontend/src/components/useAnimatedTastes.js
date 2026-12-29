import { useEffect, useRef, useState } from "react";
import { TASTES } from "../config.js";

const DURATION = 280; // milliseconds

// Moves smoothly from the old taste scores to the new ones.
export function useAnimatedTastes(target) {
  const [shown, setShown] = useState(target);
  const shownRef = useRef(target);
  const { spicy, sweet, salty, sour } = target;

  useEffect(() => {
    const from = shownRef.current;
    const to = { spicy, sweet, salty, sour };
    if (TASTES.every((taste) => from[taste] === to[taste])) return;

    function show(tastes) {
      shownRef.current = tastes;
      setShown(tastes);
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      show(to);
      return;
    }

    let frame;
    const start = performance.now();

    function step(now) {
      const progress = Math.min(Math.max((now - start) / DURATION, 0), 1);
      const eased = 1 - (1 - progress) ** 3; // fast start, slow end
      show(Object.fromEntries(TASTES.map((taste) => [taste, from[taste] + (to[taste] - from[taste]) * eased])));
      if (progress < 1) frame = requestAnimationFrame(step);
    }

    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [spicy, sweet, salty, sour]);

  return shown;
}
