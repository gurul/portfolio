"use client";
import { useEffect, useRef, useState } from "react";
import s from "./livesite.module.css";

type Props = { src: string; title: string; active: boolean; address?: string; /** layout width the site is rendered at on large frames */ width?: number };

/**
 * The real product, running. It renders at a true desktop (or phone) width and
 * is scaled to fit. It takes the pointer only after a click, so the page can
 * still be scrolled past it.
 */
export default function LiveSite({ src, title, active, address, width = 1360 }: Props) {
  const view = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0, bar: 0 });
  const [using, setUsing] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const el = view.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight, bar: innerWidth - document.documentElement.clientWidth }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    if (!active) setUsing(false);
  }, [active]);

  const layout = box.w < 560 ? 390 : width;
  const k = box.w / layout || 1;
  return (
    <div className={s.frame} onKeyDown={(e) => e.key === "Escape" && setUsing(false)}>
      <div className={s.bar}>
        <span>{address ?? new URL(src, "https://x.y").host.replace(/^www\./, "")}</span>
        {using ? (
          <button type="button" onClick={() => setUsing(false)}>
            done
          </button>
        ) : (
          <a href={src} target="_blank" rel="noreferrer">
            open<span className="sr"> {title} in a new tab</span>
          </a>
        )}
      </div>
      <div ref={view} className={s.view}>
        {box.w > 0 && (
          <iframe src={src} title={title} loading="lazy" onLoad={() => setReady(true)} tabIndex={using ? 0 : -1} allow="camera; microphone; autoplay; clipboard-write"
            style={{ width: layout + box.bar /* its scrollbar, as wide as ours, falls outside the frame */, height: box.h / k, transform: `scale(${k})`, opacity: ready ? 1 : 0, pointerEvents: using ? "auto" : "none" }} />
        )}
        {!using && (
          <button type="button" className={s.use} onClick={() => setUsing(true)} aria-label={`use ${title} here`}>
            <span>click to use it</span>
          </button>
        )}
      </div>
    </div>
  );
}
