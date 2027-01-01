"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState, ViewTransition, type ComponentType } from "react";
import type { Project, Slug } from "@/lib/content";
import { useInView } from "@/lib/hooks";
import type { SceneProps } from "@/lib/types";
import s from "./projects.module.css";

const THUMBS: Record<Slug, ComponentType<SceneProps>> = {
  storeybox: dynamic(() => import("@/worlds/storeybox/Thumb"), { ssr: false }),
  eve: dynamic(() => import("@/worlds/eve/Thumb"), { ssr: false }),
  handyman: dynamic(() => import("@/worlds/handyman/Thumb"), { ssr: false }),
  heylily: dynamic(() => import("@/worlds/heylily/Thumb"), { ssr: false }),
  harborline: dynamic(() => import("@/worlds/harborline/Thumb"), { ssr: false }),
  slideflow: dynamic(() => import("@/worlds/slideflow/Thumb"), { ssr: false }),
  debrief: dynamic(() => import("@/worlds/debrief/Thumb"), { ssr: false }),
};

/** One project on the home page: its live world, then a quiet caption. */
export default function Stage({ project: p, lead = false }: { project: Project; lead?: boolean }) {
  const [near, isNear] = useInView<HTMLElement>("900px 0px");
  const [box, active] = useInView<HTMLDivElement>("-8% 0px");
  const [load, setLoad] = useState(false);
  useEffect(() => {
    if (isNear) setLoad(true);
  }, [isNear]);
  const Thumb = THUMBS[p.slug];

  return (
    <article ref={near} id={p.slug} className={lead ? s.lead : s.small}>
      <ViewTransition name={`world-${p.slug}`} share="morph" default="none">
        <div ref={box} className={s.stage} style={{ background: p.ground, color: p.ink }}>
          {load && <Thumb active={active} />}
        </div>
      </ViewTransition>
      <div className={s.caption}>
        <div>
          <h3>
            {p.name} <span>{p.kind}</span>
          </h3>
          <p>{p.blurb}</p>
          {p.note && <p className={s.note}>{p.note}</p>}
        </div>
        <ul>
          <li>
            <Link href={`/${p.slug}`} className={s.open} aria-label={`explore ${p.name}`}>
              explore
            </Link>
          </li>
          {p.href !== p.repo && (
            <li>
              <a href={p.href} target="_blank" rel="noreferrer">
                live site<span className="sr"> for {p.name}, opens in a new tab</span>
              </a>
            </li>
          )}
          {p.repo && (
            <li>
              <a href={p.repo} target="_blank" rel="noreferrer">
                GitHub<span className="sr"> for {p.name}, opens in a new tab</span>
              </a>
            </li>
          )}
        </ul>
      </div>
    </article>
  );
}
