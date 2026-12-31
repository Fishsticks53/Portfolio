"use client";

// An editor window: each analyzer underlines its finding and files it, with its evidence.
import { useState } from "react";
import { on, usePlay } from "./pen";

const LINES = [
  'import { tax } from "./tax";',
  "",
  "export function total(items: Item[]) {",
  "  const rate = 0.18;",
  "  return items.reduce((s, i) => s + i.price, 0);",
  "}",
  "",
  "export const legacyTotal = total;",
  "",
  "export function withTax(items: Item[]) {",
  "  const sum = items.reduce((s, i) => s + i.price, 0);",
  "  return sum + tax(sum);",
  "}",
];
const FINDINGS = [
  { tool: "ESLint", line: 4, rule: "no-unused-vars", evidence: "rate is declared here and never read." },
  { tool: "Knip", line: 8, rule: "unused export", evidence: "No file imports legacyTotal." },
  { tool: "dependency-cruiser", line: 1, rule: "circular dependency", evidence: "invoice.ts → tax.ts → invoice.ts" },
  { tool: "jscpd", line: 11, rule: "duplicated block", evidence: "Same expression as line 5." },
];
const TOKEN = /(\b(?:import|from|export|function|const|return)\b|"[^"]*"|\b\d+(?:\.\d+)?\b)/;
const kind = (t: string) => (t.startsWith('"') ? "str" : /^\d/.test(t) ? "num" : "key");

export function Gatekeeper() {
  const { ref, step, play, jump } = usePlay(FINDINGS.length, 1100);
  const [open, setOpen] = useState<number | null>(null);
  const show = (i: number) => {
    jump(FINDINGS.length);
    setOpen(open === i ? null : i);
  };
  return (
    <div className="demo gk" ref={ref}>
      <div className="gk-title">
        <i /><i /><i />
        <span>src/billing/invoice.ts</span>
        <button type="button" onClick={() => { setOpen(null); play(); }}>▶ Run checks</button>
      </div>
      <ol className="gk-code">
        {LINES.map((line, n) => {
          const i = FINDINGS.findIndex((f) => f.line === n + 1);
          const found = i >= 0 && step > i;
          return (
            <li key={n} className={found ? `hit f${i}${open === i ? " sel" : ""}` : undefined}>
              {found && <button type="button" className="gk-mark" aria-label={`${FINDINGS[i].tool} on line ${n + 1}`} aria-expanded={open === i} onClick={() => show(i)} />}
              <code style={{ paddingLeft: `${line.length - line.trimStart().length}ch` }}>
                <span>{line.trimStart().split(TOKEN).map((t, k) => (k % 2 ? <em key={k} className={kind(t)}>{t}</em> : t))}</span>
              </code>
              {found && open === i && <p className="gk-evidence">{FINDINGS[i].evidence}</p>}
            </li>
          );
        })}
      </ol>
      <div className="gk-panel">
        <h4>Problems <b>{step}</b></h4>
        <ul>
          {FINDINGS.map((f, i) => (
            <li key={f.tool} className={`f${i}`}>
              <button type="button" aria-pressed={open === i} onClick={() => show(i)}>
                <b>{f.tool}</b>
                <span>{step > i ? `${f.rule} · line ${f.line}` : "running…"}</span>
              </button>
              {open === i && <p>{f.evidence}</p>}
            </li>
          ))}
        </ul>
        <p className={`gk-stamp${on(step === FINDINGS.length)}`}>held at the gate</p>
      </div>
    </div>
  );
}
