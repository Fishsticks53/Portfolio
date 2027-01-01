// The clock behind the demos: counts steps on a timer. Kept free of React so node can test it.

/** `ms` is how long each step holds: one number for all, or one per step. */
export function createClock(ms: number | number[], onStep: (step: number) => void, total = 0) {
  // Infinity means "finished", however many steps the demo has.
  let step = Infinity, running = false, picked = false;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const stop = () => clearTimeout(timer);
  const schedule = () => {
    stop();
    if (running && step < total) timer = setTimeout(() => set(step + 1), Array.isArray(ms) ? ms[step] : ms);
  };
  const set = (n: number) => {
    step = n;
    onStep(n);
    schedule();
  };
  /** Starts again from 0. Without motion, shows the finished state. */
  const play = (motion = true) => {
    running = motion;
    set(motion ? 0 : Infinity);
  };

  return {
    play,
    stop,
    /** Stops the clock on a step the visitor picked. */
    jump(n: number) {
      picked = true;
      running = false;
      set(n);
    },
    /** The demo scrolled into or out of view. True once there is nothing left to watch for. */
    see(visible: boolean, motion: boolean) {
      // Once a visitor picks a step, scrolling must not restart the story over their choice.
      if (picked) return true;
      if (!visible) {
        set(0);
        return false;
      }
      play(motion);
      return true;
    },
    setTotal(n: number) {
      total = n;
      schedule();
    },
  };
}
