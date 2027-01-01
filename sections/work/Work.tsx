"use client";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { EDUCATION } from "@/lib/content";
import { clamp, useFrame, useReducedMotion } from "@/lib/hooks";
import type { SceneProps } from "@/lib/types";
import { Field } from "./field";
import { LAST, ROLES } from "./roles";
import s from "./Work.module.css";

export default function Work({ active }: SceneProps) {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const line = useRef<HTMLElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const field = useRef<Field | null>(null);
  const shown = useRef(-1);
  const pinned = useRef(false);
  // a jump that has to travel names its destination up front, so the dots skip the stops between
  const jump = useRef<{ to: number; until: number } | null>(null);

  useEffect(() => {
    const el = canvas.current!;
    const f = new Field(el);
    field.current = f;
    const size = () => {
      const { clientWidth: w, clientHeight: h } = el;
      if (!w || !h) return;
      const css = getComputedStyle(el);
      pinned.current = css.getPropertyValue("--pinned").trim() === "1";
      const pad = (side: string) => parseFloat(css.getPropertyValue(`--${side}`)) || 0;
      const x = pad("pl");
      const y = pad("pt");
      f.layout(w, h, { x, y, w: w - x - pad("pr"), h: h - y - pad("pb") });
      if (reduced) {
        f.show(LAST, 1, true);
        f.step(0.016);
      }
    };
    const ro = new ResizeObserver(size);
    ro.observe(el);
    return () => ro.disconnect();
  }, [reduced]);

  /** Where the reader is: whole part is the role, fraction is how far through it. */
  const locate = useCallback(() => {
    const t = track.current!.getBoundingClientRect();
    const view = stage.current!.getBoundingClientRect();
    if (pinned.current) return { top: view.top, at: clamp(-t.top / (t.height - view.height)) * ROLES.length };
    const mark = Math.max(view.bottom, 0) + (window.innerHeight - view.bottom) * 0.42;
    let at = 0;
    for (const [i, li] of [...list.current!.children].entries()) {
      const r = li.getBoundingClientRect();
      if (r.top <= mark) at = i + clamp((mark - r.top) / r.height, 0, 0.999);
    }
    return { top: view.top, at };
  }, []);

  useFrame((now, dt) => {
    const { top, at } = locate();
    let to = Math.min(LAST, Math.floor(at));
    if (jump.current) {
      if (now > jump.current.until || to === jump.current.to) jump.current = null;
      else to = jump.current.to;
    }
    const drawn = top > window.innerHeight * 0.62 ? -1 : to;
    if (drawn !== shown.current) {
      field.current?.show(drawn, drawn > shown.current ? 1 : -1);
      shown.current = drawn;
    }
    if (to !== index) setIndex(to);
    if (fill.current) fill.current.style.transform = `scaleX(${at / ROLES.length})`;
    field.current?.step(dt);
  }, active && !reduced);

  // on a phone the timeline is wider than the screen: keep the current job in the middle
  useEffect(() => {
    const el = line.current!;
    const item = el.querySelectorAll<HTMLElement>("li")[index];
    if (el.scrollWidth > el.clientWidth) el.scrollTo({ left: item.offsetLeft - (el.clientWidth - item.offsetWidth) / 2, behavior: "smooth" });
  }, [index]);

  const go = (i: number) => {
    const t = track.current!.getBoundingClientRect();
    const view = stage.current!.getBoundingClientRect();
    const by = pinned.current
      ? t.top + ((i + 0.3) / ROLES.length) * (t.height - view.height)
      : list.current!.children[i].getBoundingClientRect().top - view.height;
    const held = t.top <= 1 && t.bottom >= view.height;
    if (!held) jump.current = { to: i, until: performance.now() / 1000 + 1.6 };
    // while the stage is pinned an instant scroll is invisible, so the dots do the travelling
    window.scrollBy({ top: by, behavior: held ? "instant" : "smooth" });
  };

  const lean = (e: PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    field.current?.point(e.clientX - r.left, e.clientY - r.top);
  };
  const rest = () => field.current?.release();

  return (
    <section id="work" className={s.work} aria-labelledby="work-title">
      <header className={s.head}>
        <h2 id="work-title">from research to product</h2>
        <div className={s.intro}>
          <p>my work experience, from foundational research to product building and engineering. the same dots redraw themselves for each job. they are drawings, not data.</p>
          <p className={s.school}>
            {EDUCATION.school}, {EDUCATION.degree}, {EDUCATION.when}
          </p>
        </div>
      </header>

      <div ref={track} className={s.track}>
        <div ref={stage} className={s.stage}>
          <canvas ref={canvas} className={s.dots} aria-hidden="true" onPointerMove={lean} onPointerDown={lean} onPointerLeave={rest} onPointerCancel={rest} />
          <p key={index} className={s.caption} aria-hidden="true">
            {ROLES[index].caption}
          </p>
          <nav ref={line} className={s.line} aria-label="jump to a job">
            <ol>
              <span ref={fill} className={s.fill} />
              {ROLES.map((job, i) => (
                <li key={job.org + job.when}>
                  <button type="button" onClick={() => go(i)} aria-current={i === index ? "step" : undefined} className={s.stop} data-past={i < index}>
                    <span className={s.name}>{job.short}</span>
                    <span className={s.since}>{job.since}</span>
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        </div>

        <ol ref={list} className={s.roles}>
          {ROLES.map((job, i) => (
            <li key={job.org + job.when} data-on={i === index}>
              <h3>{job.org}</h3>
              <p className={s.role}>{job.role}</p>
              <p className={s.when}>{job.when}</p>
              <p className={s.what}>{job.what}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
