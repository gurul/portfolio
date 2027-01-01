"use client";
import dynamic from "next/dynamic";
import { useEffect, useState, type ComponentType } from "react";
import { BENCH, LINKS, type BenchItem, type BenchSlug } from "@/lib/content";
import { useInView } from "@/lib/hooks";
import type { SceneProps } from "@/lib/types";
import s from "./bench.module.css";

const ITEMS: Record<BenchSlug, ComponentType<SceneProps>> = {
  so101: dynamic(() => import("@/bench/so101/Item"), { ssr: false }),
  pika: dynamic(() => import("@/bench/pika/Item"), { ssr: false }),
  gencad: dynamic(() => import("@/bench/gencad/Item"), { ssr: false }),
  knob: dynamic(() => import("@/bench/knob/Item"), { ssr: false }),
  hwlog: dynamic(() => import("@/bench/hwlog/Item"), { ssr: false }),
  cameraboi: dynamic(() => import("@/bench/cameraboi/Item"), { ssr: false }),
  leap: dynamic(() => import("@/bench/leap/Item"), { ssr: false }),
};
const WIDE: BenchSlug[] = ["so101", "pika"];

function Thing({ item }: { item: BenchItem }) {
  const [near, isNear] = useInView<HTMLElement>("800px 0px");
  const [box, active] = useInView<HTMLDivElement>("-8% 0px");
  const [load, setLoad] = useState(false);
  useEffect(() => {
    if (isNear) setLoad(true);
  }, [isNear]);
  const Item = ITEMS[item.slug];
  return (
    <article ref={near} id={item.slug} className={WIDE.includes(item.slug) ? s.wide : s.thing}>
      <div ref={box} className={s.box}>
        {load && <Item active={active} />}
      </div>
      <h3>
        <a href={item.href} target="_blank" rel="noreferrer">
          {item.name}
          <span className="sr"> on GitHub, opens in a new tab</span>
        </a>{" "}
        <span>{item.kind}</span>
      </h3>
      <p>{item.blurb}</p>
    </article>
  );
}

export default function Bench() {
  return (
    <section id="bench" className={s.bench} aria-labelledby="bench-title">
      <header>
        <h2 id="bench-title">the bench</h2>
        <p>hardware I tinker with. everything here works, so go ahead and touch it.</p>
      </header>
      <div className={s.grid}>
        {BENCH.map((b) => (
          <Thing key={b.slug} item={b} />
        ))}
        <p className={s.more}>
          The firmware, CAD files and half-finished experiments are all{" "}
          <a href={LINKS.github} target="_blank" rel="noreferrer">
            on GitHub
          </a>
          .
        </p>
      </div>
    </section>
  );
}
