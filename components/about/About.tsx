import { AWARDS, EDUCATION, LINKS, PERSON, RESEARCH } from "@/lib/content";
import { totalContributions } from "@/lib/github";
import s from "./about.module.css";

const Out = ({ href, me, children }: { href: string; me?: boolean; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel={me ? "me noreferrer" : "noreferrer"}>
    {children}
  </a>
);

export default async function About() {
  const count = await totalContributions();
  return (
    <section id="about" className={s.about} aria-labelledby="about-title">
      <div className={s.body}>
        <img className={s.man} src="/media/about/vitruvian.webp" width={1200} height={1315} loading="lazy" alt="Leonardo's Vitruvian Man, drawn in gold" />
        <h2 id="about-title">
          I&rsquo;m a product-focused engineer, and curious about everything else.
        </h2>
        <div className={s.prose}>
          <p>I love reading, writing, designing, dancing, working out, playing sports, making music and spending quality time with loved ones.</p>
          <p>
            I&rsquo;m heavily inspired by <Out href="https://en.wikipedia.org/wiki/Leonardo_da_Vinci">Leonardo da Vinci</Out>, the original Renaissance man. I want to live the
            same way: learning and making across every discipline I can reach.
          </p>
          <p>
            You can find my code on <Out me href={LINKS.github}>GitHub</Out>
            {count ? ` (${count.toLocaleString("en-US")} total contributions)` : ""}, my research on <Out me href={LINKS.orcid}>ORCID</Out>, my thoughts on{" "}
            <Out me href={LINKS.substack}>Substack</Out>, and my career on <Out me href={LINKS.linkedin}>LinkedIn</Out>.
          </p>
        </div>

        <dl className={s.facts}>
          <div id="education">
            <dt>Education</dt>
            <dd>
              {EDUCATION.school}
              <span>
                {EDUCATION.degree}, {EDUCATION.when}
              </span>
            </dd>
          </div>
          <div id="research">
            <dt>Research</dt>
            {RESEARCH.map((r) => (
              <dd key={r.href}>
                <Out href={r.href}>{r.title}</Out>
                <span>
                  {r.journal}, {r.published.slice(0, 4)}
                </span>
              </dd>
            ))}
          </div>
          <div className={s.recognition}>
            <dt>Recognition</dt>
            {AWARDS.map((a) => (
              <dd key={a.what}>
                {a.what}
                {a.by && (
                  <span>
                    {a.by}
                    {a.for && `, for ${a.for}`}
                  </span>
                )}
              </dd>
            ))}
          </div>
        </dl>
      </div>
      <footer className={s.foot}>
        <p>say hello</p>
        <ul className={s.hello}>
          <li><a href={`mailto:${PERSON.email}`}>{PERSON.email}</a></li>
          <li><Out me href={LINKS.instagram}>@gurulingamallu</Out></li>
        </ul>
        <div className={s.walk}>
          <picture>
            <source media="(max-aspect-ratio: 1)" srcSet="/media/about/athens-tall.webp" />
            <img src="/media/about/athens.webp" width={3000} height={1657} loading="lazy" alt="Raphael's fresco The School of Athens. Plato, at its centre, is said to have Leonardo da Vinci's face." />
          </picture>
        </div>
      </footer>
    </section>
  );
}
