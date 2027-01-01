"use client";
import { Player, type PlayerRef } from "@remotion/player";
import { useEffect, useRef, useState, type ComponentType } from "react";
import { useInView, useReducedMotion } from "@/lib/hooks";
import s from "./film.module.css";

type Props = {
  film: ComponentType;
  /** in thirtieths of a second */
  length: number;
  /** the moment shown, held, to someone who asked for less motion */
  poster: number;
  name: string;
};

/** A Remotion film drawn live, exactly as wide as its frame. Plays on screen; click to pause. */
export default function Film({ film, length, poster, name }: Props) {
  const [ref, active] = useInView<HTMLDivElement>("-10% 0px");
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
    if (active && on) player.current?.play();
    else player.current?.pause();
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
