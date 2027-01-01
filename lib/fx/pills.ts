// The skill pills: they fall into their box, rest on each other and can be grabbed and thrown.
// Reduced motion keeps the plain wrapped list. Focus, hover or tap names where a tool was used.
import { $, qsa, listen, all, clamp, reducedMotion, type Disposer } from "./util";
import { boxHeight, scatter, step } from "./physics";

type Pill = { el: HTMLElement; x: number; y: number; vx: number; vy: number; w: number; h: number; sx?: number; sy?: number };

export function initPills(): Disposer {
  const box = $("play"), info = $("stackInfo");
  const chips = qsa(".chip", box);
  const hint = info.textContent ?? "";
  const ds: Disposer[] = [];

  const show = (e: Event) => {
    const t = (e.target as Element).closest<HTMLElement>(".chip");
    if (!t) return;
    const name = document.createElement("b");
    name.textContent = t.dataset.n ?? "";
    info.replaceChildren(name, t.dataset.use ? ` · used in ${t.dataset.use}` : "");
  };
  ds.push(listen(box, "pointerover", show), listen(box, "focusin", show), listen(box, "pointerdown", show), () => (info.textContent = hint));
  if (reducedMotion()) return all(...ds);

  let pills: Pill[] = [];
  let held: Pill | null = null;
  let px = 0, py = 0, raf = 0, last = 0, quiet = 0, visible = false;

  const draw = () => {
    let moved = 0;
    for (const p of pills) {
      // Resting pills jitter by a fraction of a pixel; that is not movement.
      if (Math.abs(p.x - (p.sx ?? Infinity)) < 0.4 && Math.abs(p.y - (p.sy ?? Infinity)) < 0.4) continue;
      moved++;
      p.el.style.translate = `${(p.sx = p.x).toFixed(1)}px ${(p.sy = p.y).toFixed(1)}px`;
    }
    return moved;
  };
  // Fixed 60 Hz steps, so a fast screen does not speed the fall up. Stops once the pile rests.
  const frame = (now: number) => {
    raf = 0;
    const STEP = 1000 / 60;
    let n = Math.floor((now - last) / STEP);
    if (n > 0) {
      // Keep the remainder for the next frame; after a long gap, drop the backlog.
      if (n > 4) { n = 4; last = now; }
      else last += n * STEP;
      while (n--) step(pills, box.clientWidth, box.clientHeight, held);
      quiet = draw() || held ? 0 : quiet + 1;
    }
    if (visible && quiet < 30) raf = requestAnimationFrame(frame);
  };
  const wake = () => {
    quiet = 0;
    if (!raf && visible && pills.length) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };

  let width = 0;
  const fit = (sizes: { w: number; h: number }[]) => {
    width = box.clientWidth;
    box.style.height = `${boxHeight(sizes, width)}px`;
  };
  const place = () => {
    scatter(pills, box.clientWidth);
    draw();
  };
  // A new width needs a new box height and pill sizes; old positions would not fit, so they fall again.
  const resize = () => {
    if (pills.length && box.clientWidth !== width) {
      for (const p of pills) { p.w = p.el.offsetWidth; p.h = p.el.offsetHeight; }
      fit(pills);
      place();
    }
    wake();
  };

  const start = () => {
    const sizes = chips.map((el) => ({ el, w: el.offsetWidth, h: el.offsetHeight }));
    fit(sizes);
    box.classList.add("live");
    pills = sizes.map((s) => ({ ...s, x: 0, y: 0, vx: 0, vy: 0 }));
    place();
  };

  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !pills.length) start();
    wake();
  }, { threshold: 0.2 });
  io.observe(box);

  const drop = () => {
    held?.el.classList.remove("held");
    held = null;
  };
  ds.push(
    listen(box, "pointerdown", (e) => {
      const ev = e as PointerEvent;
      drop(); // a second finger takes over, so let go of the first pill
      held = pills.find((p) => p.el === (ev.target as Element).closest(".chip")) ?? null;
      if (!held) return;
      px = ev.clientX;
      py = ev.clientY;
      held.el.classList.add("held");
      held.el.setPointerCapture(ev.pointerId);
      wake();
    }),
    listen(window, "pointermove", (e) => {
      if (!held) return;
      const ev = e as PointerEvent, dx = ev.clientX - px, dy = ev.clientY - py;
      held.x += dx;
      held.y += dy;
      held.vx = clamp(dx, -30, 30);
      held.vy = clamp(dy, -30, 30);
      px = ev.clientX;
      py = ev.clientY;
      wake();
    }),
    listen(window, "pointerup", drop),
    listen(window, "pointercancel", drop),
    listen(window, "resize", resize),
    () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      box.classList.remove("live");
      box.style.height = "";
      chips.forEach((c) => (c.style.translate = ""));
    },
  );
  return all(...ds);
}
