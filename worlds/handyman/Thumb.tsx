"use client";
import { Player, type PlayerRef } from "@remotion/player";
import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "@/lib/hooks";
import Film, { LENGTH } from "./film/Film";
import s from "./handyman.module.css";

/** Handyman helping someone through a website, as a Remotion film drawn live. Click to pause. */
export default function Thumb() {
  const [ref, active] = useInView<HTMLDivElement>("-10% 0px");
  const [wide, setWide] = useState(0);
  const [choice, setChoice] = useState<boolean | null>(null);
  const still = useReducedMotion();
  const player = useRef<PlayerRef>(null);
  const on = choice ?? !still;
  // the film is drawn to the shape of its frame, so there are never bars beside it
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
      {wide > 0 && <Player ref={player} component={Film} durationInFrames={LENGTH} fps={30} compositionWidth={wide} compositionHeight={1000} initialFrame={still ? 290 : 0} loop acknowledgeRemotionLicense style={{ width: "100%", height: "100%" }} />}
      <button type="button" onClick={() => setChoice(!on)} aria-label={`${on ? "pause" : "play"} the handyman film`}>
        {!on && (
          <svg viewBox="0 0 64 64" aria-hidden="true">
            <circle cx="32" cy="32" r="32" />
            <path d="M26 20.5v23l19-11.5z" fill="#fff" />
          </svg>
        )}
      </button>
    </div>
  );
}
