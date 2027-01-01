"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import Tile from "@/components/Tile";
import { BENCH } from "@/lib/content";
import { useInView } from "@/lib/hooks";
import s from "./bench.module.css";

const Arm = dynamic(() => import("@/bench/so101/Item"), { ssr: false });
const LINES: Record<string, string> = {
  pika: "a kit car that learned to drive itself.",
  gencad: "describe a part, get the CAD.",
  knob: "turn for volume, press to pause.",
  hwlog: "catches the crash and finds the line.",
  cameraboi: "gives a coding agent eyes on your desk.",
  leap: "thumbs-up opens the mic.",
};

export default function Bench() {
  const [near, isNear] = useInView<HTMLElement>("800px 0px");
  const [box, active] = useInView<HTMLDivElement>("-8% 0px");
  const [load, setLoad] = useState(false);
  useEffect(() => {
    if (isNear) setLoad(true);
  }, [isNear]);
  const [arm, ...rest] = BENCH;
  return (
    <section ref={near} id="bench" className={s.bench} aria-labelledby="bench-title">
      <header>
        <h2 id="bench-title">the bench</h2>
        <p>hardware I tinker with. this is my actual robot arm, modelled from its own parts. move it.</p>
      </header>
      <article id="so101" className={s.wide}>
        <div ref={box} className={s.box}>
          {load && <Arm active={active} />}
        </div>
        <h3>
          <a href={arm.href} target="_blank" rel="noreferrer">
            {arm.name}
          </a>{" "}
          <span>{arm.kind}</span>
        </h3>
        <p>{arm.blurb}</p>
      </article>
      <ul className={s.grid}>
        {rest.map((b) => (
          <li key={b.slug} id={b.slug}>
            <Tile slug={b.slug} name={b.name} line={LINES[b.slug]} href={b.href} />
          </li>
        ))}
      </ul>
    </section>
  );
}
