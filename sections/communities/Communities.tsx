"use client";
import LiveSite from "@/components/LiveSite";
import { COMMUNITIES } from "@/lib/content";
import { useInView } from "@/lib/hooks";
import type { SceneProps } from "@/lib/types";
import s from "./communities.module.css";

type Community = (typeof COMMUNITIES)[number];

function Panel({ c }: { c: Community }) {
  const [near, isNear] = useInView<HTMLElement>("600px 0px");
  return (
    <article ref={near}>
      {c.slug === "cseed" ? (
        <img className={s.photo} src="/media/communities/cseed.webp" width={1600} height={1026} loading="lazy" alt="About thirty cseed members in a classroom, smiling and making a C shape with their hands" />
      ) : (
        <div className={s.site}>
          <LiveSite src={c.href} title={c.name} active={isNear} />
        </div>
      )}
      <h3>
        <a href={c.href} target="_blank" rel="noreferrer">
          {c.name}
        </a>{" "}
        <span>
          {c.role}, {c.when}
        </span>
      </h3>
      <p>{c.what}</p>
    </article>
  );
}

export default function Communities(_: SceneProps) {
  return (
    <section id="communities" className={s.communities} aria-labelledby="communities-title">
      <h2 id="communities-title">communities I helped start and grow</h2>
      <div className={s.grid}>
        {COMMUNITIES.map((c) => (
          <Panel key={c.slug} c={c} />
        ))}
      </div>
    </section>
  );
}
