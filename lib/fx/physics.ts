// How the skill pills move: gravity, walls and resting on each other. No DOM, so node can test it.
import { clamp } from "./util.ts";

export type Body = { x: number; y: number; vx: number; vy: number; w: number; h: number };

/** Tall enough for the pile; narrow boxes stack in looser columns, so they get more room. */
export function boxHeight(sizes: { w: number; h: number }[], W: number) {
  const area = sizes.reduce((sum, s) => sum + s.w * s.h, 0);
  return Math.max(460, Math.ceil((area * (W < 900 ? 2.1 : 1.5)) / W));
}

/** Scattered above the box, to fall in. */
export function scatter(pills: Body[], W: number) {
  pills.forEach((p, i) => Object.assign(p, { x: (i * 197) % Math.max(1, W - p.w), y: -60 - i * 34, vx: ((i % 5) - 2) * 0.8, vy: 0 }));
}

/** One 60 Hz step in a box of `W` by `H`. The held pill stays put and the others give way. */
export function step(pills: Body[], W: number, H: number, held: Body | null = null) {
  for (const p of pills) {
    if (p === held) continue;
    p.vy += 0.45;
    p.vx *= 0.99;
    p.x += p.vx;
    p.y += p.vy;
    if (p.y + p.h > H) { p.y = H - p.h; p.vy *= -0.35; p.vx *= 0.85; }
    if (p.x < 0 || p.x + p.w > W) p.vx *= -0.6;
  }
  // Push overlapping pairs apart along the shallower axis; a few passes keep piles stable.
  for (let pass = 0; pass < 3; pass++) {
    for (let i = 0; i < pills.length; i++) for (let j = i + 1; j < pills.length; j++) {
      const a = pills[i], b = pills[j];
      const dx = b.x + b.w / 2 - (a.x + a.w / 2), dy = b.y + b.h / 2 - (a.y + a.h / 2);
      const ox = (a.w + b.w) / 2 - Math.abs(dx), oy = (a.h + b.h) / 2 - Math.abs(dy);
      if (ox <= 0 || oy <= 0) continue;
      if (ox < oy) {
        const s = Math.sign(dx) || 1;
        if (a !== held) a.x -= (s * ox) / 2;
        if (b !== held) b.x += (s * ox) / 2;
        [a.vx, b.vx] = [b.vx * 0.6, a.vx * 0.6];
      } else {
        const s = Math.sign(dy) || 1;
        if (a !== held) a.y -= (s * oy) / 2;
        if (b !== held) b.y += (s * oy) / 2;
        a.vy = b.vy = (a.vy + b.vy) / 4;
      }
    }
    for (const p of pills) {
      p.x = clamp(p.x, 0, Math.max(0, W - p.w));
      p.y = Math.min(p.y, H - p.h);
    }
  }
}
