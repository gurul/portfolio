"use client";
import { useEffect, useRef, useState } from "react";
import s from "./livesite.module.css";

/** The real site, running, to look at: laid out at a true desktop (or phone) width and scaled to fit. */
export default function LiveSite({ src, title }: { src: string; title: string }) {
  const view = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0, bar: 0 });
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const el = view.current!;
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight, bar: innerWidth - document.documentElement.clientWidth }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const layout = box.w < 560 ? 390 : 1360;
  const k = box.w / layout || 1;
  return (
    <div className={s.frame}>
      <a className={s.bar} href={src} target="_blank" rel="noreferrer">
        <span>{new URL(src).host.replace(/^www\./, "")}</span>
        <span>
          open<span className="sr"> {title} in a new tab</span>
        </span>
      </a>
      <div ref={view} className={s.view}>
        {box.w > 0 && (
          <iframe src={src} title={title} loading="lazy" onLoad={() => setReady(true)} tabIndex={-1}
            style={{ width: layout + box.bar /* its scrollbar, as wide as ours, falls outside the frame */, height: box.h / k, transform: `scale(${k})`, opacity: ready ? 1 : 0 }} />
        )}
      </div>
    </div>
  );
}
