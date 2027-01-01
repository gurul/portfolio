"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState, type ComponentType } from "react";
import type { Project } from "@/lib/content";
import { useInView } from "@/lib/hooks";
import { LINES } from "@/lib/reels";
import type { SceneProps } from "@/lib/types";
import s from "./projects.module.css";

const THUMBS: Record<string, ComponentType<SceneProps>> = {
  storeybox: dynamic(() => import("@/worlds/storeybox/Thumb"), { ssr: false }),
  eve: dynamic(() => import("@/worlds/eve/Thumb"), { ssr: false }),
  handyman: dynamic(() => import("@/worlds/handyman/Thumb"), { ssr: false }),
};

/** One of the three lead projects: its name, then the thing itself, large and alive. */
export default function Stage({ project: p }: { project: Project }) {
  const [near, isNear] = useInView<HTMLElement>("900px 0px");
  const [box, active] = useInView<HTMLDivElement>("-8% 0px");
  const [load, setLoad] = useState(false);
  useEffect(() => {
    if (isNear) setLoad(true);
  }, [isNear]);
  const Thumb = THUMBS[p.slug];
  return (
    <article ref={near} id={p.slug} className={s.lead}>
      <header>
        <h3>
          <Link href={`/${p.slug}`}>{p.name}</Link>
        </h3>
        <p>{LINES[p.slug]}</p>
      </header>
      <div ref={box} className={`${s.stage} ${s[p.slug] ?? ""}`}>
        {load && <Thumb active={active} />}
      </div>
    </article>
  );
}
