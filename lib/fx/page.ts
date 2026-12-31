// Page-level behavior: theme switch, scroll reveals, the summary lighting up, the experience
// timeline, the cursor dot and project notes, magnetic buttons and the copy-email button.
// Content stays visible without any of this.
import { $, qs, qsa, listen, all, clamp, reducedMotion, type Disposer } from "./util";

export function initPage(email: string): Disposer {
  const still = reducedMotion();
  const mouse = matchMedia("(hover:hover) and (pointer:fine)").matches;
  const root = document.documentElement;
  const ds: Disposer[] = [];

  /* theme switch */
  const sw = $("theme");
  const light = () => root.dataset.theme === "light";
  sw.setAttribute("aria-pressed", String(light()));
  ds.push(listen(sw, "click", () => {
    const next = light() ? "dark" : "light";
    root.dataset.theme = next;
    sw.setAttribute("aria-pressed", String(next === "light"));
    localStorage.setItem("theme", next);
  }));

  /* reveal: only elements already below the fold are lowered, so the first screen is complete at load */
  if (!still) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.remove("pre");
        io.unobserve(e.target);
      }
    }), { rootMargin: "0px 0px -8% 0px" });
    qsa(".rv").forEach((el) => {
      if (el.getBoundingClientRect().top > innerHeight * 0.92) {
        el.classList.add("pre");
        io.observe(el);
      }
    });
    ds.push(() => io.disconnect());

    /* pop-in groups: timeline roles, paper, college and certificate cards */
    const timers: ReturnType<typeof setTimeout>[] = [];
    const pop = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) {
        const el = e.target;
        el.classList.add("in");
        pop.unobserve(el);
        timers.push(setTimeout(() => el.classList.remove("js", "in"), 2600));
      }
    }), { rootMargin: "0px 0px -12% 0px" });
    qsa(".tj,.paper,.vit,.cert").forEach((el) => {
      if (el.getBoundingClientRect().top > innerHeight * 0.92) {
        el.classList.add("js");
        pop.observe(el);
      }
    });
    ds.push(() => {
      pop.disconnect();
      timers.forEach(clearTimeout);
    });
  }

  /* the summary lights up word by word as it is scrolled into view */
  if (!still) {
    const say = $("say");
    const text = say.textContent ?? "";
    const words = text.split(" ").map((w) => {
      const s = document.createElement("span");
      s.textContent = w;
      return s;
    });
    say.replaceChildren(...words.flatMap((s, i) => (i ? [" ", s] : [s])));
    const paint = () => {
      const r = say.getBoundingClientRect();
      const p = (innerHeight * 0.85 - r.top) / (r.height * 0.9);
      words.forEach((w, i) => w.classList.toggle("dim", i / words.length >= p));
    };
    ds.push(listen(window, "scroll", paint, { passive: true }), listen(window, "resize", paint), () => (say.textContent = text));
    paint();
  }

  /* the timeline line fills as the section scrolls past */
  const tl = document.getElementById("tline"), fill = document.getElementById("tlFill");
  if (tl && fill) {
    const upd = () => {
      const r = tl.getBoundingClientRect();
      fill.style.setProperty("--p", (still ? 1 : clamp((innerHeight * 0.62 - r.top) / r.height, 0, 1)).toFixed(3));
    };
    ds.push(listen(window, "scroll", upd, { passive: true }), listen(window, "resize", upd));
    upd();
  }

  if (!still && mouse) {
    const dot = document.createElement("div"), note = document.createElement("div");
    dot.className = "cursor-dot";
    note.className = "cursor-note";
    dot.setAttribute("aria-hidden", "true");
    note.setAttribute("aria-hidden", "true");
    document.body.append(note, dot);
    const hide = () => note.classList.remove("on");
    ds.push(
      listen(window, "pointermove", (e) => {
        const p = e as PointerEvent, on = p.target as Element;
        dot.style.translate = `${p.clientX}px ${p.clientY}px`;
        dot.classList.toggle("big", !!on.closest("a,button,summary"));
        // The note follows the pointer over a project title only, never over its demo.
        const text = on.closest("summary")?.parentElement?.dataset.note;
        if (!text) return hide();
        note.textContent = text;
        note.style.translate = `${Math.min(p.clientX + 30, innerWidth - 270)}px ${p.clientY + 28}px`;
        note.classList.add("on");
      }, { passive: true }),
      listen(window, "scroll", hide, { passive: true }),
      () => { dot.remove(); note.remove(); },
    );

    /* magnetic buttons lean toward the cursor */
    qsa(".btn").forEach((b) => {
      ds.push(listen(b, "pointermove", (e) => {
        const r = b.getBoundingClientRect(), p = e as PointerEvent;
        b.style.translate = `${(p.clientX - r.left - r.width / 2) * 0.14}px ${(p.clientY - r.top - r.height / 2) * 0.22}px`;
      }), listen(b, "pointerleave", () => (b.style.translate = "")));
    });
  }

  /* copy email, with a text-selection fallback when the clipboard is blocked */
  const copy = document.getElementById("copy");
  if (copy) {
    const flash = (text: string) => {
      copy.textContent = text;
      setTimeout(() => (copy.textContent = "Copy email"), 1600);
    };
    ds.push(listen(copy, "click", async () => {
      try {
        await navigator.clipboard.writeText(email);
        flash("Copied");
      } catch {
        const r = document.createRange();
        r.selectNodeContents(qs("#mail"));
        const s = getSelection();
        s?.removeAllRanges();
        s?.addRange(r);
        flash("Email selected");
      }
    }));
  }
  return all(...ds);
}
