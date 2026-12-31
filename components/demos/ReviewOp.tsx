"use client";

// A map of aspect clusters. Each review's phrase flies to the nearest one, or starts a new one.
import { on, usePlay } from "./pen";

const CLUSTERS = [
  { name: "Battery", x: 130, y: 120, c: "#8c93ff" },
  { name: "Screen", x: 470, y: 110, c: "#2fbfa9" },
  { name: "Delivery", x: 120, y: 290, c: "#e0a040" },
  { name: "Price", x: 485, y: 285, c: "#f4708a" },
  { name: "Comfort", x: 300, y: 300, c: "#b277ff" },
];
const NEW = 4;
const REVIEWS = [
  { before: "It ", phrase: "never needed charging", after: " all week.", to: 0, note: "ReviewOp, a Prototypical Network: implicit aspect, nearest prototype Battery." },
  { before: "", phrase: "Arrived in two days", after: ", no fuss.", to: 2, note: "ReviewOp: implicit aspect, nearest prototype Delivery." },
  { before: "The ", phrase: "strap rubbed my wrist", after: " raw.", to: NEW, note: "No prototype is close enough, so ReviewOp treats it as a category it never saw in training. FACET, a mixture of experts, groups aspects across domains without domain labels." },
];
// The same scatter on the server and in the browser.
const rnd = (i: number) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const DOTS = CLUSTERS.map((c, k) =>
  Array.from({ length: 16 }, (_, i) => {
    const a = rnd(k * 40 + i) * 6.283, r = 8 + rnd(k * 40 + i + 20) * 46;
    return { x: (c.x + Math.cos(a) * r).toFixed(1), y: (c.y + Math.sin(a) * r * 0.75).toFixed(1) };
  }),
);

export function ReviewOp() {
  const { ref, step, play, jump } = usePlay(REVIEWS.length, 2400);
  const review = REVIEWS[Math.max(0, step - 1)];
  const target = step > 0 ? CLUSTERS[review.to] : { x: 300, y: 26 };
  return (
    <div className="demo ro" ref={ref}>
      <p className="ro-quote" key={review.phrase}>
        “{review.before}<mark className={on(step > 0).trim()}>{review.phrase}</mark>{review.after}”
      </p>
      <svg viewBox="0 0 600 370" role="img" aria-label="Map of aspect clusters. The review's phrase moves to the nearest cluster.">
        {CLUSTERS.map((c, k) => (
          <g key={c.name} className={`ro-cluster${step > 0 && review.to === k ? " hit" : ""}${k === NEW ? ` fresh${on(step === REVIEWS.length)}` : ""}`} style={{ color: c.c }}>
            <ellipse cx={c.x} cy={c.y} rx="66" ry="52" />
            {DOTS[k].map((d, i) => <circle key={i} cx={d.x} cy={d.y} r="3.4" />)}
            <text x={c.x} y={c.y - 62} textAnchor="middle">{c.name}</text>
          </g>
        ))}
        <g className="ro-point" style={{ transform: `translate(${target.x}px, ${target.y}px)` }}>
          <circle r="17" />
          <circle r="7" />
        </g>
      </svg>
      <p className="ro-note" aria-live="polite">{step > 0 && review.note}</p>
      <div className="ro-ctl">
        <button type="button" onClick={() => jump((step % REVIEWS.length) + 1)}>Try another review →</button>
        <button type="button" onClick={play}>Play all</button>
      </div>
    </div>
  );
}
