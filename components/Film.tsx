"use client";
import { Thumbnail } from "@remotion/player";
import { useEffect, useRef, useState, type ComponentType } from "react";
import { useReducedMotion } from "@/lib/hooks";
import s from "./film.module.css";

type Props = {
  film: ComponentType;
  /** in thirtieths of a second */
  length: number;
  /** the moment shown, held, to someone who asked for less motion */
  poster: number;
  name: string;
};

/** A Remotion film drawn live, exactly as wide as its frame, on a clock of its own: Remotion's Player keeps time by
 *  the browser's audio, which browsers hold back until a click, so silent films would wait for one. It starts from the top once most of it is on
 *  screen, pauses as it leaves, and rewinds when it is gone. Click to pause. */
export default function Film({ film, length, poster, name }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [wide, setWide] = useState(0);
  const [choice, setChoice] = useState<boolean | null>(null);
  const still = useReducedMotion();
  const end = length * 2; // drawn at sixty a second
  const [frame, setFrame] = useState(0);
  const time = useRef(0);
  const on = choice ?? !still;
  useEffect(() => {
    const el = ref.current!;
    const ro = new ResizeObserver(() => setWide(Math.round((1000 * el.clientWidth) / el.clientHeight)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      // how much of it is showing, out of the most that could
      const seen = e.intersectionRect.height / Math.min(e.boundingClientRect.height, e.rootBounds?.height ?? innerHeight);
      if (seen >= 0.5) setActive(true);
      else if (seen < 0.3) setActive(false);
      if (!e.isIntersecting) {
        setChoice(null);
        time.current = still ? poster * 2 : 0;
        setFrame(time.current);
      }
    }, { threshold: Array.from({ length: 21 }, (_, i) => i / 20) });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, [still, poster]);
  useEffect(() => {
    if (!active || !on) return;
    let last = performance.now();
    let id = requestAnimationFrame(function tick(now) {
      // after a hidden tab or a hitch, carry on from where it was instead of jumping ahead
      time.current = (time.current + (Math.min(100, Math.max(0, now - last)) * 60) / 1000) % end;
      last = now;
      setFrame(Math.floor(time.current));
      id = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(id);
  }, [active, on, end]);
  return (
    <div ref={ref} className={s.film}>
      {wide > 0 && (
        <Thumbnail component={film} frameToDisplay={frame} durationInFrames={end} fps={60} compositionWidth={wide} compositionHeight={1000}
          style={{ width: "100%", height: "100%" }} />
      )}
      <button type="button" onClick={() => setChoice(!on)} aria-label={`${on ? "pause" : "play"} the ${name} film`}>
        {!on && (
          <svg viewBox="0 0 64 64" aria-hidden="true">
            <circle cx="32" cy="32" r="32" />
            <path d="M26 20.5v23l19-11.5z" />
          </svg>
        )}
      </button>
    </div>
  );
}
