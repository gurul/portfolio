import { AWARDS, EDUCATION, LINKS, NARRATIVES, PERSON, RESEARCH } from "@/lib/content";
import { yearContributions } from "@/lib/github";
import Cheetah from "./Cheetah";
import Sky from "./Sky";
import s from "./about.module.css";

const Out = ({ href, me, children }: { href: string; me?: boolean; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel={me ? "me noreferrer" : "noreferrer"}>
    {children}
  </a>
);

export default async function About() {
  const count = await yearContributions();
  return (
    <section id="about" className={s.about} aria-labelledby="about-title">
      <Sky />
      <div className={s.body}>
        <h2 id="about-title">
          My name is <Out href={LINKS.instagram}>{PERSON.fullName}</Out>, or Guru (<span lang="te">{PERSON.native}</span>) for short.
        </h2>
        <div className={s.prose}>
          <p>I love reading, writing, designing, dancing, working out, playing sports, making music and spending quality time with loved ones.</p>
          <p>
            I&rsquo;m heavily inspired by <Out href="https://en.wikipedia.org/wiki/Leonardo_da_Vinci">Leonardo da Vinci</Out>, the original Renaissance man. I want to live the
            same way: endlessly curious, learning and making across every discipline I can reach.
          </p>
          <p>
            You can find my code on <Out me href={LINKS.github}>GitHub</Out>
            {count ? ` (${count.toLocaleString("en-US")} contributions in the last year)` : ""}, my research on <Out me href={LINKS.orcid}>ORCID</Out>, my thoughts on{" "}
            <Out me href={LINKS.substack}>Substack</Out>, and my career on <Out me href={LINKS.linkedin}>LinkedIn</Out>.
          </p>
        </div>

        <dl className={s.facts}>
          <div id="research">
            <dt>research</dt>
            {RESEARCH.map((r) => (
              <dd key={r.href}>
                <Out href={r.href}>{r.title}</Out>
                <span>
                  {r.journal}, {r.published.slice(0, 4)}
                </span>
              </dd>
            ))}
          </div>
          <div>
            <dt>recognition</dt>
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
          <div>
            <dt>education</dt>
            <dd>
              {EDUCATION.degree}
              <span>
                {EDUCATION.school}, {EDUCATION.when}
              </span>
            </dd>
          </div>
        </dl>

        <div className={s.narratives}>
          <h3>narratives experienced</h3>
          <p>{NARRATIVES.join(", ")}.</p>
        </div>
      </div>
      <Cheetah />
      <footer className={s.foot}>
        <p>the sky over the west coast on January 30, 2006, at about 9 pm. every star is where it was.</p>
        <p>
          <Out me href={LINKS.linkedin}>say hello on LinkedIn</Out>
        </p>
      </footer>
    </section>
  );
}
