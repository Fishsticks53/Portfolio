"use client";

// Shared pieces of the demos: the red-pen loop and the "play once when seen" clock.
import { useCallback, useEffect, useRef, useState } from "react";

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
  // Infinity means "finished", however many steps the demo has.
  const [step, setStep] = useState(Infinity);
  const [running, setRunning] = useState(false);
  // Once a visitor picks a step, scrolling must not restart the story over their choice.
  const picked = useRef(false);

  const play = useCallback(() => {
    const motion = !still();
    setStep(motion ? 0 : Infinity);
    setRunning(motion);
  }, []);
  const jump = useCallback((n: number) => {
    picked.current = true;
    setRunning(false);
    setStep(n);
  }, []);

  useEffect(() => {
    if (still() || !ref.current) return;
    const io = new IntersectionObserver(([e]) => {
      if (picked.current) return io.disconnect();
      if (!e.isIntersecting) return setStep(0);
      io.disconnect();
      play();
    }, { threshold: 0.3 });
    io.observe(ref.current);
    return () => io.disconnect();
    // A new total is a new story, so it is watched and played again.
  }, [play, total]);

  useEffect(() => {
    if (!running || step >= total) return;
    const t = setTimeout(() => setStep((s) => s + 1), ms);
    return () => clearTimeout(t);
  }, [running, step, total, ms]);

  return { ref, step: Math.min(step, total), play, jump };
}
