"use client";
import { COMMUNITIES } from "@/lib/content";
import { useInView } from "@/lib/hooks";
import type { SceneProps } from "@/lib/types";
import Globe from "./Globe";
import s from "./communities.module.css";

type Community = (typeof COMMUNITIES)[number];

function Panel({ c }: { c: Community }) {
  const [near, isNear] = useInView<HTMLElement>("600px 0px");
  return (
    <article ref={near}>
      <div className={s.panel}>
        <div className={s.frame}>
          <a className={s.bar} href={c.href} target="_blank" rel="noreferrer">
            <span>{new URL(c.href).host.replace(/^www\./, "")}</span>
            <span>
              open<span className="sr"> {c.name} in a new tab</span>
            </span>
          </a>
          <div className={s.view}>
            {c.slug === "globalshapers" ? (
              <Globe active={isNear} />
            ) : c.slug === "shapers" ? (
              <img src="/media/communities/shapers.webp" width={1920} height={1058} loading="lazy" style={{ objectPosition: "top" }} alt="The Shapers AI site: Real businesses, real local impact, with its first client, SpringRoll House in Seattle" />
            ) : c.slug === "aic" ? (
              <img className={s.page} src="/media/communities/aic.webp" width={1920} height={1062} loading="lazy" alt="The AI Collective Seattle site: How We Gather, over four photos of its events" />
            ) : (
              <img src="/media/communities/cseed.webp" width={1600} height={1026} loading="lazy" alt="About thirty cseed members in a classroom, smiling and making a C shape with their hands" />
            )}
          </div>
        </div>
      </div>
      <h3>
        <a href={c.href} target="_blank" rel="noreferrer">
          {c.name}
        </a>
        <span>
          {c.role}, {c.when}
        </span>
      </h3>
      <p>{c.what}</p>
    </article>
  );
}

const by = (slug: Community["slug"]) => COMMUNITIES.find((c) => c.slug === slug)!;

export default function Communities(_: SceneProps) {
  return (
    <section id="communities" className={s.communities} aria-labelledby="communities-title">
      <h2 id="communities-title">Communities I helped start and grow</h2>
      <div className={s.grid}>
        {(["globalshapers", "shapers", "aic", "cseed"] as const).map((slug) => (
          <Panel key={slug} c={by(slug)} />
        ))}
      </div>
    </section>
  );
}
