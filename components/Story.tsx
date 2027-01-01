import { ViewTransition, type ReactNode } from "react";
import { PROJECTS, type Slug } from "@/lib/content";
import Emblem from "./Emblem";
import s from "./story.module.css";

type Beat = { title: string; text: ReactNode };

/** The shared page for a project: its name, its picture, a few plain paragraphs, and where to go next. */
export default function Story({ slug, show, beats, links = [] }: { slug: Slug; show?: ReactNode; beats: Beat[]; links?: [label: string, href: string][] }) {
  const p = PROJECTS.find((x) => x.slug === slug)!;
  const out: [string, string][] = [...(p.href !== p.repo ? [[`open ${p.hrefLabel}`, p.href] as [string, string]] : []), ...(p.repo ? [["the code on GitHub", p.repo] as [string, string]] : []), ...links];
  return (
    <main className={s.story}>
      <header>
        <h1>{p.name}</h1>
        <p>{p.blurb}</p>
      </header>
      {show ?? (
        <ViewTransition name={`world-${slug}`} share="morph" default="none">
          <div className={s.art} style={{ background: p.ground }}>
            <Emblem slug={slug} fit />
          </div>
        </ViewTransition>
      )}
      <div className={s.beats}>
        {beats.map((b) => (
          <section key={b.title}>
            <h2>{b.title}</h2>
            <p>{b.text}</p>
          </section>
        ))}
      </div>
      <p className={s.links}>
        {out.map(([label, href]) => (
          <a key={href} href={href} target="_blank" rel="noreferrer">
            {label}
          </a>
        ))}
      </p>
      {p.note && <p className={s.note}>{p.note}</p>}
    </main>
  );
}
