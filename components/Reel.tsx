"use client";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/hooks";
import LiveSite from "./LiveSite";
import s from "./reel.module.css";

type Chapter = { key: string; label: string };

/** The real product, recorded in use: chapters to pick from, pause, and the product itself. */
export default function Reel({ slug, name, active, chapters, live }: { slug: string; name: string; active: boolean; chapters: Chapter[]; live?: string }) {
  const [i, setI] = useState(0);
  const [stopped, setStopped] = useState(false);
  const [using, setUsing] = useState(false);
  const still = useReducedMotion();
  const video = useRef<HTMLVideoElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [asked, setAsked] = useState(false);
  const playing = active && !using && !stopped && (!still || asked);

  useEffect(() => {
    if (playing) video.current?.play().catch(() => {});
    else video.current?.pause();
  }, [playing, i]);
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const tick = () => {
      const v = video.current;
      if (v?.duration && bar.current) bar.current.style.transform = `scaleX(${v.currentTime / v.duration})`;
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [playing, i]);

  return (
    <div className={s.reel}>
      <div className={`${s.field} ${s.large}`}>
        <div className={s.window}>
          {using && live ? (
            <LiveSite src={live} title={name} active={active} open />
          ) : (
            <video ref={video} key={i} src={`/media/reels/${slug}-${chapters[i].key}.mp4`} poster={`/media/reels/${slug}-${chapters[i].key}.jpg`} muted playsInline preload={active ? "auto" : "none"} onEnded={() => setI((i + 1) % chapters.length)} aria-hidden="true" />
          )}
        </div>
      </div>
      <div className={s.controls}>
        <ol className={s.chapters}>
          {chapters.map((c, n) => (
            <li key={c.key}>
              <button type="button" aria-pressed={!using && n === i} onClick={() => {
                setUsing(false);
                setStopped(false);
                setAsked(true);
                if (n === i && video.current) video.current.currentTime = 0;
                setI(n);
              }}>
                <i>{!using && n === i && <span key={i} ref={bar} />}</i>
                {c.label}
              </button>
            </li>
          ))}
        </ol>
        <div className={s.side}>
          {!using && (
            <button type="button" onClick={() => {
              setAsked(true);
              setStopped(playing);
            }}>
              {playing ? "pause" : "play"}
            </button>
          )}
          {live && (
            <button type="button" className={s.live} onClick={() => setUsing(!using)}>
              {using ? "back to the clips" : "use the real one"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
