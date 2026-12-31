"use client";

// A paper chart: the note is written by hand, checked line by line, then corrected and signed.
import { Loop, on, usePlay } from "./pen";

const TALK = [["Dr", "What brings you in today?"], ["Pt", "I’ve had a headache for two days."], ["Dr", "Any fever?"], ["Pt", "No fever, but I feel tired."]];
const NOTE = ["Reports headache for two days.", "Reports fatigue.", "Temperature recorded at 38 °C."];
const FIX = "No fever reported.";
// Steps 1-3 draft a sentence each, 4-6 check them, 7 is the judge's rewrite.
const STAGES: [name: string, did: string, until: number][] = [["Generator", "drafted", 3], ["Verifier", "checked", 6], ["Judge", "corrected", 7]];

export function Caresum() {
  const { ref, step, play, jump } = usePlay(7, 900);
  return (
    <div className="demo cs" ref={ref}>
      <i className="cs-clip" aria-hidden="true" />
      <div className="cs-paper">
        <div className="cs-cols">
          <div className="cs-tape">
            <h4>Transcript</h4>
            {TALK.map(([who, said], i) => (
              <p key={said}>
                <b>{who}</b>
                <span className={i === 3 ? `circle${on(step >= 6)}` : undefined}>{said}{i === 3 && <Loop />}</span>
              </p>
            ))}
          </div>
          <div>
            <h4>Clinical note</h4>
            <ul className="cs-note">
              {NOTE.map((text, i) => {
                const bad = i === 2;
                return (
                  <li key={text}>
                    {bad && <span className={`cs-fix pen${on(step >= 7)}`}>{FIX}</span>}
                    <span className={`pen${on(step > i)}`}>
                      <span className={bad ? `strike${on(step >= 6)}` : undefined}>{text}</span>
                    </span>
                    <span className={`cs-check pen${on(step >= 4 + i)}${bad ? " bad" : ""}`}>{bad ? "✗ not said" : "✓"}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
        <div className="cs-sign">
          {STAGES.map(([name, did, until]) => (
            <button key={name} type="button" onClick={() => jump(until)}>
              <span className={`pen${on(step >= until)}`}>{did}</span>
              <b>{name}</b>
            </button>
          ))}
          <button type="button" className="cs-again" onClick={play}>Write it again</button>
        </div>
      </div>
    </div>
  );
}
