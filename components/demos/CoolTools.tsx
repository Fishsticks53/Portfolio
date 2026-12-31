"use client";

// A small desktop: the dock launches each tool into a window. A tool listed in content/resume.md
// without a scene or icon here still opens with its description.
import { useState, type ReactNode } from "react";
import type { Tool } from "@/lib/resume";
import { Loop, on, usePlay } from "./pen";

type Row = [text: string, mark: "ok" | "strike" | "circle", note: string, then?: string];
const SCENES: Record<string, Row[]> = {
  CodePack: [["src/App.tsx", "ok", "kept"], ["node_modules/", "strike", "ignored"], ["src/api.ts", "ok", "kept"], ["dist/", "strike", "ignored"]],
  AgentSync: [["Claude: instructions edited", "circle", "the source"], ["Codex: out of date", "strike", "", "Codex: aligned"], ["Antigravity: out of date", "strike", "", "Antigravity: aligned"]],
  JSONLab: [['{ "tool": "JSONLab" "local": true }', "strike", "missing a comma", '{ "tool": "JSONLab", "local": true }']],
  "API Key Vault": [["OPENAI_API_KEY  ••••••••••••", "ok", "encrypted, on this machine"], ["Windows Hello", "circle", "it’s you"], ["sk-proj-••••••a41f", "ok", "unlocked"]],
  PortPilot: [[":3000  node", "ok", "listening"], [":5173  vite", "ok", "listening"], [":8000  uvicorn", "strike", "stopped safely"]],
  MarkItDown: [["meeting-notes.docx", "circle", "converted on this computer"], ["# Meeting notes", "ok", "Markdown"], ["- first point", "ok", ""]],
  WorkspacePilot: [["npm run dev", "ok", "running"], ["uvicorn app:app", "ok", "running"], ["docker compose up", "ok", "opened together"]],
  SyncPilot: [["api: 2 commits behind", "strike", "", "api: up to date"], ["web: 1 commit behind", "strike", "", "web: up to date"], ["setup: npm install", "ok", "finished"]],
};
const ICONS: Record<string, ReactNode> = {
  "CodePack": <><path d="M12 3l8 4v10l-8 4-8-4V7z"/><path d="M4 7l8 4 8-4M12 11v10"/></>,
  "AgentSync": <><path d="M20 11a8 8 0 0 0-14-4M4 13a8 8 0 0 0 14 4"/><path d="M6 3v4h4M18 21v-4h-4"/></>,
  "JSONLab": <><path d="M9 4C6 4 6 6 6 8v2c0 1-1 2-2 2 1 0 2 1 2 2v2c0 2 0 4 3 4M15 4c3 0 3 2 3 4v2c0 1 1 2 2 2-1 0-2 1-2 2v2c0 2 0 4-3 4"/></>,
  "API Key Vault": <><circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l3 3"/></>,
  "PortPilot": <><rect x="4" y="8" width="16" height="9" rx="2"/><path d="M8 8V5M12 8V5M16 8V5M8 17v2M16 17v2"/></>,
  "MarkItDown": <><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 15V9l2.5 3L12 9v6M16 9v6m0 0l-2-2m2 2l2-2"/></>,
  "WorkspacePilot": <><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 10l3 2.5L7 15M12 15h5"/></>,
  "SyncPilot": <><circle cx="6" cy="6" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="8" r="2"/><path d="M6 8v8M18 10c0 4-6 3-6 6"/></>,
};

export function CoolTools({ tools }: { tools: Tool[] }) {
  const [at, setAt] = useState(0);
  const tool = tools[at];
  const rows = SCENES[tool?.name] ?? [];
  const { ref, step, play } = usePlay(rows.length, 650);
  if (!tool) return null;
  return (
    <div className="demo ct" ref={ref}>
      <p className="ct-menu"><span>localhost</span><span>nothing leaves this machine</span></p>
      <div className="ct-win" key={tool.name}>
        <p className="ct-bar"><i /><i /><i /><b>{tool.name}</b></p>
        <p className="ct-what" aria-live="polite">{tool.description}</p>
        <ul>
          {rows.map(([text, mark, note, then], i) => {
            const done = step > i;
            return (
              <li key={text}>
                <code className={mark === "ok" ? undefined : `${mark}${on(done)}`}>{text}{mark === "circle" && <Loop />}</code>
                {then && <code className={`ct-then appear${on(done)}`}>{then}</code>}
                {note && <span className={`pen${on(done)}${mark === "strike" ? " red" : ""}`}>{note}</span>}
              </li>
            );
          })}
        </ul>
      </div>
      <div className="ct-dock">
        {tools.map((t, i) => (
          <button key={t.name} type="button" aria-pressed={i === at} onClick={() => { setAt(i); play(); }}>
            <svg viewBox="0 0 24 24" aria-hidden="true">{ICONS[t.name] ?? <path d="M12 6v12M6 12h12" />}</svg>
            <span>{t.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
