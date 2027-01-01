import Link from "next/link";
import { PROJECTS, SITE_URL, type Slug } from "@/lib/content";
import type { Metadata } from "next";
import Emblem from "./Emblem";
import s from "./worldpage.module.css";

export function worldMetadata(slug: Slug): Metadata {
  const p = PROJECTS.find((x) => x.slug === slug)!;
  const description = `${p.kind}: ${p.blurb}`;
  return { title: p.name, description, alternates: { canonical: `/${slug}` }, openGraph: { title: `${p.name} by Guru`, description, url: `/${slug}` } };
}

/** Wraps a project's own page with the way onward and its structured data. */
export default function WorldPage({ slug, children }: { slug: Slug; children: React.ReactNode }) {
  const i = PROJECTS.findIndex((p) => p.slug === slug);
  const p = PROJECTS[i];
  const next = PROJECTS[(i + 1) % PROJECTS.length];
  const ld = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: p.name,
    description: p.blurb,
    url: `${SITE_URL}/${p.slug}`,
    sameAs: [p.href, p.repo].filter(Boolean),
    creator: { "@id": `${SITE_URL}/#person` },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      {children}
      <aside className={s.next} aria-label="next project">
        <Link href={`/${next.slug}`}>
          <span className={s.mark}>
            <Emblem slug={next.slug} />
          </span>
          <span className={s.label}>
            <span>next</span>
            <strong>{next.name}</strong>
            <span>{next.kind}</span>
          </span>
        </Link>
        <Link href="/#projects" className={s.all}>
          all projects
        </Link>
      </aside>
    </>
  );
}
