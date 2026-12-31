import { loadResume } from "@/lib/content";
import { Header, Footer } from "@/components/Header";
import { Hero, Intro } from "@/components/Hero";
import { Work } from "@/components/Work";
import { Experience } from "@/components/Experience";
import { Research } from "@/components/Research";
import { Skills } from "@/components/Skills";
import { Contact } from "@/components/Contact";
import { Fx } from "@/components/Fx";

export default function Page() {
  const r = loadResume();
  return (
    <>
      <Header r={r} />
      <main id="top">
        <Hero r={r} />
        <div className="wrap">
          <Intro r={r} />
          <Work r={r} />
          <Experience r={r} />
          <Research r={r} />
          <Skills r={r} />
          <Contact r={r} />
        </div>
      </main>
      <Footer r={r} />
      <Fx email={r.email} />
    </>
  );
}
