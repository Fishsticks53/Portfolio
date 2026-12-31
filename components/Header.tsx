import type { Resume } from "@/lib/resume";
import { asset } from "@/lib/paths";

export function Header({ r }: { r: Resume }) {
  return (
    <header>
      <nav className="nav" aria-label="Main">
        <a className="brand" href="#top">{r.name}</a>
        <ul>
          <li><a href="#work">Projects</a></li>
          <li><a href="#experience">Experience</a></li>
          <li><a href="#writing">Research</a></li>
          <li><a href="#skills">Skills</a></li>
          <li><a href="#contact">Contact</a></li>
        </ul>
        <button className="sw" id="theme" type="button" aria-label="Light theme" aria-pressed="false" />
        <a className="btn pri" href={asset(r.resumeFile)} download>Resume</a>
      </nav>
    </header>
  );
}

export function Footer({ r }: { r: Resume }) {
  return (
    <footer>
      <div className="wrap">
        <span>{r.name} · {r.location}</span>
        <span>Built from <span className="num">content/resume.md</span></span>
      </div>
    </footer>
  );
}
