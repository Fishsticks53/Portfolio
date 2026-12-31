import type { Resume } from "@/lib/resume";
import { asset } from "@/lib/paths";

export function Contact({ r }: { r: Resume }) {
  return (
    <section id="contact" className="contact">
      <h2>Let’s talk.</h2>
      <p className="lede">{r.openTo}</p>
      <div className="mail">
        <code id="mail">{r.email}</code>
        <button className="btn" id="copy" type="button">Copy email</button>
      </div>
      <div className="cta">
        <a className="btn pri" href={asset(r.resumeFile)} download>Download resume</a>
        <a className="btn" href={r.github} rel="noopener noreferrer">GitHub</a>
        {r.linkedin && <a className="btn" href={r.linkedin} rel="noopener noreferrer">LinkedIn</a>}
      </div>
    </section>
  );
}
