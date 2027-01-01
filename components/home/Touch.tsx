"use client";
import { useEffect, useRef, useState } from "react";
import { damp, useFinePointer, useFrame, useInView, useReducedMotion } from "@/lib/hooks";
import s from "./hero.module.css";

// The sprite: 24 stills of my own SO-101, 4 across, folded to touching.
const W = 864;
const H = 688;
const NEAR = 17; // reaching, a breath short of the finger
const TOUCH = 23;

/** Adam's hand, from Michelangelo's ceiling, and a robot arm reaching back. Point at them and they touch. */
export default function Touch() {
  const [box, active] = useInView<HTMLDivElement>();
  const canvas = useRef<HTMLCanvasElement>(null);
  const sheet = useRef<HTMLImageElement | null>(null);
  const m = useRef({ at: 0, shown: -1 });
  const [ready, setReady] = useState(false);
  const [touching, setTouching] = useState(false);
  const still = useReducedMotion();
  const mouse = useFinePointer();

  useEffect(() => {
    const img = new Image();
    img.src = "/media/hero/reach.webp";
    let gone = false;
    img.decode().then(() => {
      if (gone) return;
      sheet.current = img;
      setReady(true);
    }, () => {});
    return () => {
      gone = true;
    };
  }, []);
  // with no pointer to bring them together, they meet on their own
  useEffect(() => {
    if (mouse || !ready || !active) return;
    const t = setTimeout(() => setTouching(true), 1900);
    return () => clearTimeout(t);
  }, [mouse, ready, active]);

  useFrame((_, dt) => {
    const o = m.current;
    const to = touching ? TOUCH : NEAR;
    o.at = still ? to : damp(o.at, to, touching || o.at > NEAR ? 7 : 2.6, dt);
    const i = Math.round(o.at);
    if (i === o.shown) return;
    o.shown = i;
    const c = canvas.current!.getContext("2d")!;
    c.clearRect(0, 0, W, H);
    c.drawImage(sheet.current!, (i % 4) * W, Math.floor(i / 4) * H, W, H, 0, 0, W, H);
  }, ready && active);

  return (
    <div ref={box} className={s.touch} role="img" aria-label="Adam's hand from Michelangelo's Creation of Adam, and my robot arm reaching out to it"
      onPointerEnter={() => setTouching(true)} onPointerLeave={(e) => e.pointerType === "mouse" && setTouching(false)}>
      <div className={s.adam}>
        <img src="/media/hero/adam.webp" alt="" width={1335} height={590} fetchPriority="high" />
      </div>
      <canvas ref={canvas} width={W} height={H} data-ready={ready} />
    </div>
  );
}
