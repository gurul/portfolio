"use client";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { clamp, damp, useFrame, useReducedMotion } from "@/lib/hooks";
import type { SceneProps } from "@/lib/types";
import { drawGlobe, HUBS, type Spin } from "./sphere";
import s from "./globe.module.css";

/** Seconds at each hub, and how many of them are spent getting there. */
const STAY = 2.5;
const FLY = 1.1;
const aim = (i: number) => ({ yaw: -HUBS[i].lon - 16, pitch: clamp(HUBS[i].lat * 0.75, -24, 34) });
const swift = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/** From hub to hub around the world, starting at home. Drag to look around. */
export default function Globe({ active }: SceneProps) {
  const [hub, setHub] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const spin = useRef<Spin>({ yaw: aim(0).yaw + 50, pitch: 18, toYaw: aim(0).yaw, toPitch: aim(0).pitch });
  const clock = useRef(FLY);
  const drag = useRef<null | { x: number; y: number; yaw: number; pitch: number }>(null);
  const rest = useRef(0);

  const paint = () => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const dpr = Math.min(devicePixelRatio, 2);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawGlobe(ctx, el.width / dpr, spin.current, hub, swift(clamp(clock.current / FLY)), clock.current - FLY);
  };
  const latest = useRef(paint);
  useEffect(() => {
    latest.current = paint;
    if (reduced) paint();
  });
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      el.width = el.height = Math.round(el.clientWidth * Math.min(devicePixelRatio, 2));
      latest.current();
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useFrame((_, dt) => {
    const v = spin.current;
    const ease = reduced ? 1000 : drag.current ? 30 : 3.6;
    v.yaw = damp(v.yaw, v.toYaw, ease, dt);
    v.pitch = damp(v.pitch, v.toPitch, ease, dt);
    if (!reduced && !drag.current) {
      rest.current = Math.max(0, rest.current - dt);
      if (!rest.current) clock.current += dt;
      if (clock.current > STAY) {
        const next = (hub + 1) % HUBS.length;
        const to = aim(next);
        clock.current = next ? 0 : FLY; // home again: a new trip
        v.toYaw = to.yaw + 360 * Math.round((v.toYaw - to.yaw) / 360); // the short way round
        v.toPitch = to.pitch;
        setHub(next);
      }
    }
    paint();
  }, active);

  const look = (yaw: number, pitch: number) => {
    spin.current.toYaw = yaw;
    spin.current.toPitch = clamp(pitch, -35, 60);
    rest.current = 2.5;
  };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, yaw: spin.current.yaw, pitch: spin.current.pitch };
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const perPx = 115 / canvas.current!.offsetWidth;
    look(d.yaw + (e.clientX - d.x) * perPx, d.pitch + (e.clientY - d.y) * perPx);
  };
  const onKey = (e: KeyboardEvent) => {
    const step = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, 10], ArrowDown: [0, -10] }[e.key];
    if (!step) return;
    e.preventDefault();
    look(spin.current.toYaw + step[0], spin.current.toPitch + step[1]);
  };

  return (
    <div className={s.root} role="group" aria-label="globe of cities with a hub, turn it with the arrow keys" tabIndex={0}
      onKeyDown={onKey} onPointerDown={down} onPointerMove={move} onPointerUp={() => (drag.current = null)} onPointerCancel={() => (drag.current = null)}>
      <canvas ref={canvas} className={s.ball} aria-hidden="true" />
      <p className={s.city} aria-hidden="true">
        {HUBS.map((h, i) => (
          <span key={h.name} data-at={i === hub ? "here" : i === (hub + HUBS.length - 1) % HUBS.length ? "left" : "ahead"}>
            <b>{h.name}</b>
          </span>
        ))}
      </p>
    </div>
  );
}
