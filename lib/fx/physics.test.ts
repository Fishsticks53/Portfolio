import { test } from "node:test";
import assert from "node:assert/strict";
import { boxHeight, scatter, step, type Body } from "./physics.ts";

/** As many pills as the site has, in the range of widths they render at. */
const makePills = (n = 33): Body[] => Array.from({ length: n }, (_, i) => ({ x: 0, y: 0, vx: 0, vy: 0, w: 60 + ((i * 37) % 90), h: 33 }));
const run = (pills: Body[], W: number, H: number, steps: number, held: Body | null = null) => {
  for (let i = 0; i < steps; i++) step(pills, W, H, held);
};
const inside = (p: Body, W: number, H: number) => p.x >= 0 && p.x + p.w <= W && p.y >= 0 && p.y + p.h <= H + 0.01;
/** How deep two pills sit in each other, along the shallower axis. */
const overlap = (a: Body, b: Body) => Math.min(Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
const drop = (W: number) => {
  const pills = makePills(), H = boxHeight(pills, W);
  scatter(pills, W);
  run(pills, W, H, 900);
  return { pills, H };
};

test("pills start above the box and within its width", () => {
  const pills = makePills();
  scatter(pills, 300);
  assert.ok(pills.every((p) => p.y < 0 && p.x >= 0 && p.x + p.w <= 300));
});

for (const W of [272, 342, 720, 1100]) {
  test(`in a ${W}px box the pile lands inside, comes to rest and stays stacked`, () => {
    const { pills, H } = drop(W);
    assert.ok(pills.every((p) => inside(p, W, H)), "a pill is outside the box");
    const before = pills.map((p) => [p.x, p.y]);
    run(pills, W, H, 30);
    assert.ok(pills.every((p, i) => Math.abs(p.x - before[i][0]) < 1 && Math.abs(p.y - before[i][1]) < 1), "the pile is still moving");
    const deepest = Math.max(...pills.flatMap((a, i) => pills.slice(i + 1).map((b) => overlap(a, b))));
    // The weight of a pile presses pills a few px into each other; this catches one passing into another.
    assert.ok(deepest < 33 / 3, `two pills overlap by ${deepest}px`);
  });
}

test("a pill falls to the floor and stays there", () => {
  const p: Body = { x: 50, y: 0, vx: 0, vy: 0, w: 100, h: 33 };
  run([p], 400, 460, 300);
  assert.equal(p.y, 460 - 33);
});

test("a thrown pill bounces off the wall and stays in the box", () => {
  const p: Body = { x: 290, y: 100, vx: 30, vy: 0, w: 100, h: 33 };
  step([p], 400, 460);
  assert.equal(p.x, 300);
  assert.ok(p.vx < 0);
});

test("a pill lands on a held one, which stays where it is", () => {
  const held: Body = { x: 100, y: 200, vx: 0, vy: 0, w: 100, h: 33 };
  const other: Body = { x: 120, y: 0, vx: 0, vy: 0, w: 100, h: 33 };
  run([held, other], 400, 460, 300, held);
  assert.deepEqual([held.x, held.y], [100, 200]);
  assert.ok(Math.abs(other.y - (200 - 33)) < 2, `landed at ${other.y}`);
});

test("after the box narrows, a fresh scatter brings every pill back inside", () => {
  const { pills } = drop(1100);
  const H = boxHeight(pills, 342);
  scatter(pills, 342);
  run(pills, 342, H, 900);
  assert.ok(pills.every((p) => inside(p, 342, H)));
});
