import type { Resume } from "@/lib/resume";
import { ICONS, SHORT_LABEL, SKILL_ICON } from "@/lib/icons";

// A wrapped list of pills as rendered; lib/fx/pills.ts turns it into the throwable pile.
export function Skills({ r }: { r: Resume }) {
  return (
    <section id="skills">
      <div className="sh"><h2>Tools I reach for</h2></div>
      <div className="play" id="play">
        {r.skills.flatMap((g, gi) =>
          g.items.map((s) => {
            const icon = ICONS[SKILL_ICON[s.name]];
            const short = SHORT_LABEL[s.name];
            return (
              <button key={g.group + s.name} className={`chip g${gi % 4}`} type="button" data-n={s.name} data-use={s.usedIn} aria-label={`${short ? `${short}, ` : ""}${s.name}, ${g.group}`}>
                {icon && <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icon} /></svg>}
                {short ?? s.name}
              </button>
            );
          }),
        )}
      </div>
      <ul className="legend">
        {r.skills.map((g, gi) => <li key={g.group} className={`g${gi % 4}`}>{g.group}</li>)}
      </ul>
      <p className="stack-info" id="stackInfo" aria-live="polite">Point at or tap a tool to see where I used it.</p>
    </section>
  );
}
