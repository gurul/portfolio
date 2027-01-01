"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { clamp, useFrame } from "@/lib/hooks";
import type { SceneProps } from "@/lib/types";
import { LAST, ROLES } from "./roles";
import s from "./Work.module.css";

export default function Work({ active }: SceneProps) {
  const [index, setIndex] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const line = useRef<HTMLElement>(null);
  const fill = useRef<HTMLLIElement>(null);
  const pics = useRef<HTMLDivElement>(null);
  const pinned = useRef(false);
  // a jump that has to travel names its destination up front, so the line skips the stops between
  const jump = useRef<{ to: number; until: number } | null>(null);

  useEffect(() => {
    const el = stage.current!;
    const ro = new ResizeObserver(() => (pinned.current = getComputedStyle(el).getPropertyValue("--pinned").trim() === "1"));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /** Where the reader is: whole part is the role, fraction is how far through it. */
  const locate = useCallback(() => {
    const t = track.current!.getBoundingClientRect();
    const view = stage.current!.getBoundingClientRect();
    if (pinned.current) return clamp(-t.top / (t.height - view.height)) * ROLES.length;
    const mark = Math.max(view.bottom, 0) + (window.innerHeight - view.bottom) * 0.42;
    let at = 0;
    for (const [i, li] of [...list.current!.children].entries()) {
      const r = li.getBoundingClientRect();
      if (r.top <= mark) at = i + clamp((mark - r.top) / r.height, 0, 0.999);
    }
    return at;
  }, []);

  useFrame((now) => {
    if (!track.current || !stage.current || !fill.current) return; // leaving the page
    const at = locate();
    let to = Math.min(LAST, Math.floor(at));
    if (jump.current) {
      if (now > jump.current.until || to === jump.current.to) jump.current = null;
      else to = jump.current.to;
    }
    if (to !== index) setIndex(to);
    // the site in the frame scrolls as its job goes by
    const shot = pics.current?.children[to]?.querySelector<HTMLElement>("img:not([src$=svg])");
    if (shot) shot.style.transform = `translateY(${-Math.max(0, Math.min(shot.offsetHeight - shot.parentElement!.offsetHeight, shot.parentElement!.offsetHeight)) * clamp((at - to - 0.15) / 0.75)}px)`;
    // stops differ in width on a phone, so measure the line to where the current one sits
    const bar = fill.current!;
    const stop = bar.parentElement!.children[to] as HTMLElement;
    bar.style.transform = `scaleX(${(stop.offsetLeft + stop.offsetWidth * clamp(at - to)) / bar.offsetWidth})`;
  }, active);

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
    // while the stage is pinned an instant scroll is invisible, so only the picture changes
    window.scrollBy({ top: by, behavior: held ? "instant" : "smooth" });
  };

  return (
    <section id="work" className={s.work} aria-labelledby="work-title">
      <header className={s.head}>
        <h2 id="work-title">from research to product</h2>
        <p className={s.intro}>my work experience, from foundational research to product building and engineering.</p>
      </header>

      <div ref={track} className={s.track}>
        <div ref={stage} className={s.stage}>
          <div ref={pics} className={s.pics}>
            {ROLES.map((job, i) => (
              <div key={job.org + job.when} className={s.pic} data-in={i <= index} data-on={i === index} inert={i !== index}>
                <a className={s.bar} href={`https://${job.site}`} target="_blank" rel="noreferrer">
                  <span>{job.site}</span>
                  <span>open</span>
                </a>
                <div className={s.view} style={{ background: job.colour }}>
                  {job.pic ? <img src={`/media/work/${job.pic}.webp`} alt={`${job.short}'s website`} loading="lazy" /> : job.logo ? <img className={s.logo} src={`/media/work/${job.logo}.svg`} alt={job.short} loading="lazy" /> : <span className={s.name2}>{job.short}</span>}
                </div>
              </div>
            ))}
          </div>
          <nav ref={line} className={s.line} aria-label="jump to a job">
            <ol>
              {ROLES.map((job, i) => (
                <li key={job.org + job.when}>
                  <button type="button" onClick={() => go(i)} aria-current={i === index ? "step" : undefined} className={s.stop} data-past={i < index}>
                    <span className={s.name}>{job.short}</span>
                    <span className={s.since}>{job.since}</span>
                  </button>
                </li>
              ))}
              <li ref={fill} className={s.fill} aria-hidden="true" />
            </ol>
          </nav>
        </div>

        <ol ref={list} className={s.roles}>
          {ROLES.map((job, i) => (
            <li key={job.org + job.when} data-on={i === index}>
              <h3>
                <a href={`https://${job.site}`} target="_blank" rel="noreferrer">
                  {job.org}
                </a>
              </h3>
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
