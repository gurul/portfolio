"use client";
import LiveSite from "@/components/LiveSite";
import { COMMUNITIES } from "@/lib/content";
import { useInView } from "@/lib/hooks";
import type { SceneProps } from "@/lib/types";
import Globe from "./Globe";
import s from "./communities.module.css";

type Community = (typeof COMMUNITIES)[number];

function Panel({ c }: { c: Community }) {
  const [near, isNear] = useInView<HTMLElement>("600px 0px");
  return (
    <article ref={near} className={s[c.slug]}>
      {c.slug === "cseed" ? (
        <img className={s.photo} src="/media/communities/cseed.webp" width={1600} height={1026} loading="lazy" alt="About thirty cseed members in a classroom, smiling and making a C shape with their hands" />
      ) : c.slug === "globalshapers" ? (
        <div className={s.globe}>
          <Globe active={isNear} />
        </div>
      ) : (
        <div className={s.site}>
          <LiveSite src={c.href} title={c.name} active={isNear} />
        </div>
      )}
      <div>
      <h3>
        <a href={c.href} target="_blank" rel="noreferrer">
          {c.name}
        </a>{" "}
        <span>
          {c.role}, {c.when}
        </span>
      </h3>
      <p>{c.what}</p>
      </div>
    </article>
  );
}

const by = (slug: Community["slug"]) => COMMUNITIES.find((c) => c.slug === slug)!;

export default function Communities(_: SceneProps) {
  return (
    <section id="communities" className={s.communities} aria-labelledby="communities-title">
      <h2 id="communities-title">communities I helped start and grow</h2>
      <div className={s.grid}>
        {(["globalshapers", "shapers", "aic", "cseed"] as const).map((slug) => (
          <Panel key={slug} c={by(slug)} />
        ))}
      </div>
    </section>
  );
}
