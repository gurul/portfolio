"use client";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { clamp, damp, useFrame, useReducedMotion } from "@/lib/hooks";
import type { SceneProps } from "@/lib/types";
import { DOTS, PLACES, drawGlobe, place, turnTo, type Spin } from "./sphere";
import s from "./globe.module.css";

export default function Globe({ active }: SceneProps) {
  const [moving, setMoving] = useState(true);
  const [pick, setPick] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<(HTMLParagraphElement | null)[]>([]);
  const ball = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  // Opens looking at the Atlantic and turns home to Seattle.
  const spin = useRef<Spin>({ yaw: 20, pitch: 24, toYaw: -PLACES[0].lon - 24, toPitch: 30 });
  const drag = useRef<null | { x: number; y: number; yaw: number; pitch: number; vx: number; at: number }>(null);

  const paint = () => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const dpr = Math.min(devicePixelRatio, 2);
    const size = el.width / dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawGlobe(ctx, size, DOTS, spin.current);
    PLACES.forEach((p, i) => {
      const label = labels.current[i];
      if (!label) return;
      const at = place(p.lat, p.lon, spin.current, size);
      label.style.transform = `translate3d(${at.x}px, ${at.y}px, 0)`;
      label.style.opacity = String(clamp(at.z * 5 - 0.6));
    });
  };

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const dpr = Math.min(devicePixelRatio, 2);
      el.width = el.height = Math.round(el.clientWidth * dpr);
      paint();
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useFrame((_, dt) => {
    const v = spin.current;
    const ease = reduced ? 1000 : drag.current ? 30 : 3.2;
    v.yaw = damp(v.yaw, v.toYaw, ease, dt);
    v.pitch = damp(v.pitch, v.toPitch, ease, dt);
    if (!drag.current && Math.abs(v.yaw - v.toYaw) + Math.abs(v.pitch - v.toPitch) < 0.02) setMoving(false);
    paint();
  }, active && moving);

  const look = (i: number) => {
    setPick(i);
    turnTo(spin.current, PLACES[i]);
    setMoving(true);
  };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const v = spin.current;
    v.toYaw = v.yaw;
    v.toPitch = v.pitch;
    drag.current = { x: e.clientX, y: e.clientY, yaw: v.yaw, pitch: v.pitch, vx: 0, at: e.timeStamp };
    setMoving(true);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const perPx = 115 / e.currentTarget.offsetWidth;
    const yaw = d.yaw + (e.clientX - d.x) * perPx;
    d.vx = d.vx * 0.6 + ((yaw - spin.current.toYaw) / Math.max(e.timeStamp - d.at, 1)) * 0.4;
    d.at = e.timeStamp;
    spin.current.toYaw = yaw;
    spin.current.toPitch = clamp(d.pitch + (e.clientY - d.y) * perPx, -35, 60);
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    // Let go while moving and it keeps turning, like a real globe.
    if (e.type === "pointerup" && e.timeStamp - d.at < 60) spin.current.toYaw += clamp(d.vx * 320, -150, 150);
  };
  const onKey = (e: KeyboardEvent) => {
    const step = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, 10], ArrowDown: [0, -10] }[e.key];
    if (!step) return;
    e.preventDefault();
    spin.current.toYaw += step[0];
    spin.current.toPitch = clamp(spin.current.toPitch + step[1], -35, 60);
    setMoving(true);
  };

  return (
    <div className={s.root}>
      <div ref={ball} className={s.ball} role="group" aria-label="globe, turn it with the arrow keys" tabIndex={0} onKeyDown={onKey} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <canvas ref={canvas} aria-hidden="true" />
        {PLACES.map((p, i) => (
          <p
            key={p.name}
            ref={(el) => {
              labels.current[i] = el;
            }}
            className={s.label}
            data-home={i === 0}
            aria-hidden="true"
          >
            {i === 0 ? <i /> : null}
            <span>{p.name}</span>
          </p>
        ))}
      </div>
      <div className={s.foot}>
        <p>spin it. my hub was Seattle; Shapers AI found partners in India, China and Germany.</p>
        <div className={s.places}>
          {PLACES.map((p, i) => (
            <button key={p.name} type="button" aria-pressed={pick === i} onClick={() => look(i)}>
              {p.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
