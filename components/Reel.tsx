"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useReducedMotion } from "@/lib/hooks";
import s from "./reel.module.css";

/** The real product, recorded in use. Clips play one after another; click to pause. */
export default function Reel({ slug, name, active, clips, shape }: { slug: string; name: string; active: boolean; clips: string[]; /** width / height of the recording */ shape: string }) {
  const [i, setI] = useState(0);
  const [choice, setChoice] = useState<boolean | null>(null);
  const still = useReducedMotion();
  const video = useRef<HTMLVideoElement>(null);
  const on = choice ?? !still;
  const playing = active && on;

  useEffect(() => {
    if (playing) video.current?.play().catch(() => {});
    else video.current?.pause();
  }, [playing, i]);

  const src = `/media/reels/${slug}-${clips[i]}`;
  return (
    <div className={s.field} style={{ "--shape": shape } as CSSProperties}>
      <button type="button" className={s.window} onClick={() => setChoice(!on)} aria-label={`${on ? "pause" : "play"} the recording of ${name}`}>
        <video ref={video} key={i} src={`${src}.mp4`} poster={`${src}.jpg`} muted playsInline preload={active ? "auto" : "none"} onEnded={() => setI((i + 1) % clips.length)} aria-hidden="true" />
        {!on && (
          <svg className={s.play} viewBox="0 0 64 64" aria-hidden="true">
            <circle cx="32" cy="32" r="32" />
            <path d="M26 20.5v23l19-11.5z" />
          </svg>
        )}
      </button>
    </div>
  );
}
