"use client";
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import Emblem from "@/components/Emblem";
import type { Drive } from "@/bench/so101/drive";
import type { Stage } from "@/bench/so101/stage";
import { CARD, createView, UNIT, type View } from "@/bench/so101/view";
import { BENCH, type BenchSlug } from "@/lib/content";
import { useFrame, useInView, useReducedMotion } from "@/lib/hooks";
import s from "./bench.module.css";

type Scene = { stage: Stage; drive: Drive; pose: (q: Drive["q"]) => void };
const [ARM, ...CARDS] = BENCH;
const DWELL = 1.9; // seconds on each card while nobody is pointing

/** The bench: projects dealt out as cards, and my robot arm, which picks up the one you point at. */
export default function Bench() {
  const [near, isNear] = useInView<HTMLElement>("800px 0px");
  const [box, active] = useInView<HTMLDivElement>("-35% 0px");
  const canvas = useRef<HTMLCanvasElement>(null);
  const cards = useRef<Partial<Record<BenchSlug, HTMLLIElement | null>>>({});
  const scene = useRef<Scene | null>(null);
  const m = useRef({ dirty: true, on: null as BenchSlug | null, over: false, tour: -1, wait: 0.5 });
  const [view, setView] = useState<View | null>(null);
  const [ready, setReady] = useState(false);
  const [held, setHeld] = useState<BenchSlug | null>(null);
  const [told, setTold] = useState(ARM); // the last one picked up
  const [load, setLoad] = useState(false);
  const still = useReducedMotion();
  const size = useRef({ w: 0, h: 0 });
  const seen = useRef<View | null>(null);

  useLayoutEffect(() => {
    const el = box.current!;
    const fit = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      size.current = { w, h };
      const v = (seen.current = createView(w, h));
      setView(v);
      scene.current?.stage.look(v, w, h);
      m.current.dirty = true;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [box]);

  useEffect(() => {
    if (isNear) setLoad(true);
  }, [isNear]);
  useEffect(() => {
    if (!load) return;
    let gone = false;
    let clean = () => {};
    (async () => {
      const [{ createStage }, { loadArm }, { createDrive }] = await Promise.all([import("@/bench/so101/stage"), import("@/bench/so101/model"), import("@/bench/so101/drive")]);
      const arm = await loadArm("/media/so101/arm.bin");
      if (gone || !canvas.current) return arm.dispose();
      const stage = createStage(canvas.current);
      stage.scene.add(arm.root);
      const drive = createDrive(arm.joints, { x: 0.17, y: -0.11 });
      stage.look(seen.current!, size.current.w, size.current.h);
      scene.current = { stage, drive, pose: arm.pose };
      clean = () => {
        arm.dispose();
        stage.dispose();
        scene.current = null;
      };
      setReady(true);
    })().catch(() => {}); // no WebGL or no model: the cards are still there
    return () => {
      gone = true;
      clean();
    };
  }, [load]);

  useFrame((_, dt) => {
    const { stage, drive, pose } = scene.current!;
    const o = m.current;
    const spots = seen.current!.spots;
    if (o.on) drive.take(spots.find((c) => c.slug === o.on)!);
    else if (o.over || still) drive.take(null);
    else if ((o.wait -= dt) < 0) {
      o.tour = (o.tour + 1) % spots.length;
      o.wait = DWELL;
      drive.take(spots[o.tour]);
    }
    if (!drive.moving && !o.dirty) return;
    o.dirty = false;
    drive.update(dt);
    pose(drive.q);
    stage.render();
    for (const k in drive.lift) cards.current[k as BenchSlug]?.style.setProperty("--lift", drive.lift[k].toFixed(4));
    if (drive.held !== held) {
      setHeld(drive.held as BenchSlug | null);
      if (drive.held) setTold(BENCH.find((b) => b.slug === drive.held)!);
    }
  }, ready && active);

  const point = (slug: BenchSlug | null) => {
    const o = m.current;
    if (slug) o.tour = seen.current!.spots.findIndex((c) => c.slug === slug);
    o.on = slug;
    o.wait = 0.9;
  };
  const steer = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || m.current.on) return;
    m.current.over = true;
    const r = box.current!.getBoundingClientRect();
    scene.current?.drive.point(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2, scene.current.stage.camera);
  };

  return (
    <section ref={near} id="bench" className={s.bench} aria-labelledby="bench-title">
      <header>
        <div>
          <h2 id="bench-title">the bench</h2>
          <p>hardware I build and tinker with, shown to you by my robot arm.</p>
        </div>
        <p key={told.slug} className={s.told}>
          <strong>{told.name}</strong> <span>{told.kind}</span>
          <em>{told.blurb}</em>
        </p>
      </header>
      <div ref={box} className={s.box} onPointerMove={steer} onPointerLeave={() => { m.current.over = false; point(null); }}>
        <ul className={s.floor} data-placed={!!view} style={view ? { transform: view.matrix } : undefined}>
          {CARDS.map((b) => {
            const at = view?.spots.find((c) => c.slug === b.slug);
            return (
              <li key={b.slug} id={b.slug} ref={(el) => { cards.current[b.slug] = el; }}
                style={at && { left: (at.y - CARD.w / 2) * UNIT, top: (at.x - CARD.h / 2) * UNIT, width: CARD.w * UNIT }}>
                <a href={b.href} target="_blank" rel="noreferrer" data-front={held === b.slug} onPointerEnter={() => point(b.slug)} onPointerLeave={() => point(null)}
                  onFocus={(e) => e.currentTarget.matches(":focus-visible") && point(b.slug)} onBlur={() => point(null)}>
                  <span className={s.card}>
                    <Emblem slug={b.slug} />
                  </span>
                  <span className={s.name}>{b.name}</span>
                </a>
              </li>
            );
          })}
          <li id="so101" className={s.arm} style={view ? { left: view.sign[1] * UNIT, top: view.sign[0] * UNIT } : undefined}>
            <a href={ARM.href} target="_blank" rel="noreferrer" className={s.name}>
              {ARM.name}
            </a>
          </li>
        </ul>
        <canvas ref={canvas} data-ready={ready} aria-hidden="true" />
      </div>
    </section>
  );
}
