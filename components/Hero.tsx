import type { CSSProperties } from "react";
import type { Resume } from "@/lib/resume";

// Red-pen loop drawn around the circled word.
const Loop = () => (
  <svg className="loop" viewBox="0 0 300 70" preserveAspectRatio="none" aria-hidden="true">
    <path pathLength="1" d="M28 16C80 2 230 0 280 20C308 36 262 62 160 66C70 70 4 56 10 36C15 20 60 8 130 7" />
  </svg>
);

export function Hero({ r }: { r: Resume }) {
  return (
    <div className="hero">
      <h1>
        {r.headline.map((s, i) =>
          // The struck word is a visual edit, so screen readers skip it and hear the corrected sentence.
          s.mark === "strike" ? <del key={i} aria-hidden="true">{s.text}</del>
          : s.mark === "circle" ? <em key={i}>{s.text}<Loop /></em>
          : <span key={i}>{s.text}</span>,
        )}
      </h1>
      <p className="who">{r.title} at {r.company} · {r.location}</p>
      <a className="badge" href="#work" aria-label="See the work">
        <svg viewBox="0 0 150 150" aria-hidden="true">
          <path id="ring" d="M75 75m-58 0a58 58 0 1 1 116 0a58 58 0 1 1-116 0" fill="none" />
          <text><textPath href="#ring" textLength="360">SEE THE WORK • SEE THE WORK •</textPath></text>
        </svg>
        <svg className="down" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M5 13l7 7 7-7" /></svg>
      </a>
    </div>
  );
}

export function Intro({ r }: { r: Resume }) {
  return (
    <div className="intro">
      <p className="say" id="say">{r.summary}</p>
      <div className="facts">
        {r.facts.map((f, i) => (
          <div key={f.label} className="rv" style={{ "--d": i } as CSSProperties}>
            <b className="num">{f.value}</b>
            <span>{f.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
