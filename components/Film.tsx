"use client";
import { Player, type PlayerRef } from "@remotion/player";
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

/** A Remotion film drawn live, exactly as wide as its frame. It starts from the top once most of it is on
 *  screen, pauses as it leaves, and rewinds when it is gone. Click to pause. */
export default function Film({ film, length, poster, name }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [wide, setWide] = useState(0);
  const [choice, setChoice] = useState<boolean | null>(null);
  const still = useReducedMotion();
  const player = useRef<PlayerRef>(null);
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
        player.current?.seekTo(still ? poster * 2 : 0);
      }
    }, { threshold: Array.from({ length: 21 }, (_, i) => i / 20) });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, [still, poster]);
  useEffect(() => {
    if (!active || !on) return player.current?.pause();
    // keep it going: a tab switch, a slow load or the browser itself can stop a film that should be playing
    const go = () => {
      if (!document.hidden && player.current && !player.current.isPlaying()) player.current.play();
    };
    go();
    const t = setInterval(go, 400);
    return () => clearInterval(t);
  }, [active, on, wide > 0]);
  return (
    <div ref={ref} className={s.film}>
      {wide > 0 && (
        <Player ref={player} component={film} durationInFrames={length * 2} fps={60} compositionWidth={wide} compositionHeight={1000}
          initialFrame={still ? poster * 2 : 0} loop acknowledgeRemotionLicense style={{ width: "100%", height: "100%" }} />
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
