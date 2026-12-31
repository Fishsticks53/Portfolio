"use client";

import { useEffect } from "react";

/** Attaches every client-side effect after hydration. The page is complete without it. */
export function Fx({ email }: { email: string }) {
  useEffect(() => {
    let stopped = false;
    const stop: Array<() => void> = [];
    const cleanup = () => stop.splice(0).forEach((s) => s());
    const load = async () => {
      const [page, pills] = await Promise.all([import("@/lib/fx/page"), import("@/lib/fx/pills")]);
      if (stopped) return;
      // Started one by one, so a failure in one does not take the other with it.
      for (const init of [() => page.initPage(email), pills.initPills]) {
        try {
          stop.push(init());
        } catch (e) {
          console.error(e);
        }
      }
    };
    const run = () => { load().catch(console.error); };
    let cancelSchedule: () => void;
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(run, { timeout: 700 });
      cancelSchedule = () => window.cancelIdleCallback(id);
    } else {
      const id = setTimeout(run, 100);
      cancelSchedule = () => clearTimeout(id);
    }
    return () => {
      stopped = true;
      cancelSchedule();
      cleanup();
    };
  }, [email]);
  return null;
}
