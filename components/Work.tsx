import type { Resume } from "@/lib/resume";
import { DEMOS } from "./demos";

export function Work({ r }: { r: Resume }) {
  return (
    <section id="work">
      <div className="sh">
        <h2>Projects</h2>
        <span className="kick">Each demo uses an illustrative example</span>
      </div>
      <div>
        {r.projects.map((p, i) => {
          const demo = DEMOS[p.name];
          // A demo names its own tools, so the chips list them only when there is no demo.
          const chips = !demo && p.tools.length ? p.tools.map((t) => t.name) : p.stack;
          return (
            // The first project starts open so a demo is on view without a click.
            <details key={p.name} className="row rv" open={i === 0} data-note={p.note}>
              <summary>
                <h3>{p.name}</h3>
                <span>{p.tagline} · {p.dates}</span>
              </summary>
              <div className="feat">
                <div className="copy">
                  <ul className="project-points">
                    {p.paragraphs.map((t) => <li key={t}>{t}</li>)}
                  </ul>
                  <div className="chips">
                    {chips.map((s) => <span key={s}>{s}</span>)}
                  </div>
                </div>
                {demo && (
                  <div>
                    {demo(p.tools)}
                    <p className="cap">Illustrative example, not real data.</p>
                  </div>
                )}
              </div>
            </details>
          );
        })}
      </div>
    </section>
  );
}
