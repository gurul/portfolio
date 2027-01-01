"use client";
import { useEffect, useRef, type RefObject } from "react";
import { clamp, useFrame, useReducedMotion } from "@/lib/hooks";
import type { Label, Mood } from "./expressions";
import { drawFace } from "./draw";
import { FaceMotion, PHONE_EYES, type Geometry, type Input } from "./motion";
import s from "./Eyes.module.css";

export type Point = { x: number; y: number };
/** Room around the pair for a glance, a wide open and the marks, in points. */
const MARGIN = 46;

type Props = {
  active: boolean;
  mood?: Mood;
  expression?: { id: number; label: Label } | null;
  /** the pointer in viewport pixels, or null when nobody is there */
  pointer?: RefObject<Point | null>;
  geometry?: Geometry;
  className?: string;
};

/** eve's two eyes. The box is exactly the pair at rest; the canvas reaches past it so nothing is clipped. */
export default function Eyes({ active, mood = "idle", expression = null, pointer, geometry = PHONE_EYES, className }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const motion = useRef<FaceMotion>(null);
  const size = useRef({ w: 0, h: 0, k: 1 });
  const last = useRef("");
  const still = useReducedMotion();
  const pair = geometry.w * 2 + geometry.gap;

  const paint = (now: number, dt: number) => {
    const ctx = canvas.current?.getContext("2d");
    const { w, h, k } = size.current;
    if (!ctx || !w) return;
    motion.current ??= new FaceMotion(geometry);
    let look: Input["look"] = null;
    const at = pointer?.current;
    if (at && box.current && !still) {
      const r = box.current.getBoundingClientRect();
      const reach = Math.max(r.width, 260);
      const dx = (at.x - r.left - r.width / 2) / reach;
      const dy = (at.y - r.top - r.height / 2) / reach;
      look = { x: 34 * Math.tanh(dx * 1.5), y: 26 * Math.tanh(dy * 1.5) };
    }
    // eve's voice has no recording here: the same wobbling syllables the app's own preview uses.
    const level = mood === "speaking" && !still ? Math.max(0, Math.sin(now * 7.5)) * (0.6 + 0.4 * Math.sin(now * 1.3)) : 0;
    const f = motion.current.step(now, dt, { mood, level, expression, look, still });
    const key = [f.x, f.y, f.wide, f.left, f.right, f.corner, f.smile, f.droop, f.brow, f.flat, f.wink, f.closed]
      .map((v) => v.toFixed(3)).join() + f.marks.map((m) => `${m.scale.toFixed(2)}${m.dx.toFixed(1)}${m.dy.toFixed(1)}${m.angle.toFixed(0)}`).join();
    if (key === last.current) return;
    last.current = key;
    drawFace(ctx, f, geometry, k, w, h);
  };

  const fit = useRef(() => {});
  useEffect(() => {
    fit.current = () => {
      const c = canvas.current;
      const b = box.current;
      if (!c || !b) return;
      const k = b.clientWidth / pair;
      const w = (pair + MARGIN * 2) * k;
      const h = (geometry.h + MARGIN * 2) * k;
      const dpr = clamp(devicePixelRatio || 1, 1, 2);
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      c.getContext("2d")?.setTransform(dpr, 0, 0, dpr, 0, 0);
      size.current = { w, h, k };
      last.current = "";
      paint(performance.now() / 1000, 0.016);
    };
  });
  useEffect(() => {
    const ro = new ResizeObserver(() => fit.current());
    if (box.current) ro.observe(box.current);
    return () => ro.disconnect();
  }, []);

  useFrame(paint, active && !still);
  // Without motion the face still changes, at once, whenever its mood or expression does.
  useEffect(() => {
    if (still) paint(performance.now() / 1000, 0.016);
  });

  const inset = { left: `${(-MARGIN / pair) * 100}%`, top: `${(-MARGIN / geometry.h) * 100}%`, width: `${((pair + MARGIN * 2) / pair) * 100}%`, height: `${((geometry.h + MARGIN * 2) / geometry.h) * 100}%` };
  return (
    <div ref={box} className={`${s.box} ${className ?? ""}`} style={{ aspectRatio: `${pair} / ${geometry.h}` }} role="img" aria-label={`eve's eyes, ${expression?.label ?? mood}`}>
      <canvas ref={canvas} className={s.canvas} style={inset} />
    </div>
  );
}
