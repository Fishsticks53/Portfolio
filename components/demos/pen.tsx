"use client";

// Shared pieces of the demos: the red-pen loop and the "play once when seen" clock.
import { useCallback, useEffect, useRef, useState } from "react";
import { createClock } from "./clock";

export const Loop = () => (
  <svg className="loop" viewBox="0 0 300 70" preserveAspectRatio="none" aria-hidden="true">
    <path pathLength="1" d="M28 16C80 2 230 0 280 20C308 36 262 62 160 66C70 70 4 56 10 36C15 20 60 8 130 7" />
  </svg>
);

export const on = (yes: boolean) => (yes ? " on" : "");

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;


/**
 * Counts from 0 to `total` once the demo is on screen. The server, and reduced motion, show the
 * finished state. `jump` stops the clock on a step; `play` starts it again from 0.
 */
export function usePlay(total: number, ms = 800) {
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(Infinity);
  const [clock] = useState(() => createClock(ms, setStep));
  const play = useCallback(() => clock.play(!still()), [clock]);

  useEffect(() => {
    clock.setTotal(total);
    return clock.stop;
  }, [clock, total]);

  useEffect(() => {
    if (still() || !ref.current) return;
    const io = new IntersectionObserver(([e]) => {
      if (clock.see(e.isIntersecting, !still())) io.disconnect();
    }, { threshold: 0.3 });
    io.observe(ref.current);
    return () => io.disconnect();
    // A new total is a new story, so it is watched and played again.
  }, [clock, total]);

  return { ref, step: Math.min(step, total), play, jump: clock.jump };
}
