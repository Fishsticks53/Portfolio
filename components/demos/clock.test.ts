import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { createClock } from "./clock.ts";

/** A clock on fake time, and every step it has reported. */
function setup(t: TestContext, ms: number | number[] = 100, total = 3) {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const steps: number[] = [];
  const clock = createClock(ms, (n) => steps.push(n), total);
  const wait = (time: number) => t.mock.timers.tick(time);
  return { clock, steps, wait };
}

test("plays one step per tick and stops at the total", (t) => {
  const { clock, steps, wait } = setup(t);
  clock.play();
  wait(99);
  assert.deepEqual(steps, [0]);
  wait(1);
  assert.deepEqual(steps, [0, 1]);
  for (let i = 0; i < 10; i++) wait(100);
  assert.deepEqual(steps, [0, 1, 2, 3]);
});

test("each step can hold for its own time", (t) => {
  const { clock, steps, wait } = setup(t, [50, 200], 2);
  clock.play();
  wait(50);
  wait(199);
  assert.deepEqual(steps, [0, 1]);
  wait(1);
  assert.deepEqual(steps, [0, 1, 2]);
});

test("without motion it shows the finished state and never ticks", (t) => {
  const { clock, steps, wait } = setup(t);
  clock.play(false);
  wait(1000);
  assert.deepEqual(steps, [Infinity]);
});

test("a picked step stops the clock, and scrolling does not restart it", (t) => {
  const { clock, steps, wait } = setup(t);
  clock.play();
  wait(100);
  clock.jump(3);
  wait(1000);
  assert.deepEqual(steps, [0, 1, 3]);
  assert.equal(clock.see(false, true), true);
  assert.equal(clock.see(true, true), true);
  assert.deepEqual(steps, [0, 1, 3]);
});

test("waits at the start while out of view, and plays when seen", (t) => {
  const { clock, steps, wait } = setup(t);
  assert.equal(clock.see(false, true), false);
  wait(1000);
  assert.deepEqual(steps, [0]);
  assert.equal(clock.see(true, true), true);
  wait(100);
  assert.deepEqual(steps, [0, 0, 1]);
});

test("a changed total moves the end", (t) => {
  const { clock, steps, wait } = setup(t);
  clock.play();
  clock.setTotal(1);
  wait(100);
  wait(100);
  assert.deepEqual(steps, [0, 1]);
});

test("stop cancels the pending step, and play starts over", (t) => {
  const { clock, steps, wait } = setup(t);
  clock.play();
  wait(100);
  clock.stop();
  wait(1000);
  assert.deepEqual(steps, [0, 1]);
  clock.play();
  wait(100);
  assert.deepEqual(steps, [0, 1, 0, 1]);
});
