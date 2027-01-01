"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import Emblem from "@/components/Emblem";
import { ALL } from "@/components/links";
import { clamp, damp, useFrame, useInView, useReducedMotion } from "@/lib/hooks";
import s from "./hero.module.css";

const N = ALL.length;
const STEP = (Math.PI * 2) / N;
const IDLE = 0.055; // radians a second, until someone takes over
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const round = (v: number) => Math.round(v * 1000) / 1000;

/** Where card i sits for a given rotation: front is 1 facing you, 0 at the back. */
function place(i: number, rot: number) {
  const a = i * STEP + rot;
  const front = (Math.cos(a) + 1) / 2;
  return { x: Math.sin(a), front, scale: 0.4 + 0.6 * front };
}
function style(i: number, rot: number) {
  const { x, front, scale } = place(i, rot);
  return {
    transform: `translate(-50%, -50%) translate3d(calc(var(--rx) * ${round(x)}), calc(var(--ry) * ${round(front - 0.5)}), 0) scale(${round(scale)})`,
    zIndex: Math.round(front * 100),
  };
}
const veil = (i: number, rot: number) => round(0.82 * (1 - place(i, rot).front));

export default function Orbit() {
  const router = useRouter();
  const [ref, inView] = useInView<HTMLDivElement>();
  const reduced = useReducedMotion();
  const cards = useRef<(HTMLAnchorElement | null)[]>([]);
  const [front, setFront] = useState(0);
  const m = useRef({ rot: 0, v: IDLE, target: null as number | null, drag: null as null | { x: number; moved: number }, touched: false });

  const paint = () => {
    const { rot } = m.current;
    cards.current.forEach((el, i) => {
      if (!el) return;
      const st = style(i, rot);
      el.style.transform = st.transform;
      el.style.zIndex = String(st.zIndex);
      (el.lastElementChild as HTMLElement).style.opacity = String(veil(i, rot));
    });
    const f = ((Math.round(-rot / STEP) % N) + N) % N;
    setFront((p) => (p === f ? p : f));
  };

  useFrame((_, dt) => {
    const o = m.current;
    if (o.drag) return;
    if (o.target !== null) {
      const next = damp(o.rot, o.target, 7, dt);
      if (Math.abs(next - o.target) < 0.0004) {
        if (o.rot === o.target) return;
        o.rot = o.target;
      } else o.rot = next;
    } else if (o.touched) {
      o.rot += o.v * dt;
      o.v = damp(o.v, 0, 2.6, dt);
      if (Math.abs(o.v) < 0.35) o.target = Math.round(o.rot / STEP) * STEP;
    } else if (!reduced) o.rot += IDLE * dt;
    else return;
    paint();
  }, inView);

  const go = (i: number) => {
    const o = m.current;
    o.touched = true;
    o.target = o.rot + wrap(-i * STEP - o.rot);
    if (reduced) {
      o.rot = o.target;
      paint();
    }
  };
  const turn = (by: number) => go((front + by + N) % N);

  return (
    <div className={s.orbitWrap}>
      <div
        ref={ref}
        className={s.orbit}
        role="group"
        aria-label="All projects. Use the left and right arrow keys to turn."
        onKeyDown={(e) => {
          if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
          e.preventDefault();
          const i = (front + (e.key === "ArrowRight" ? 1 : -1) + N) % N;
          cards.current[i]?.focus({ preventScroll: true });
        }}
        onPointerDown={(e) => {
          if (e.button) return;
          m.current.drag = { x: e.clientX, moved: 0 };
          m.current.v = 0;
        }}
        onPointerMove={(e) => {
          const o = m.current;
          if (!o.drag) return;
          const dx = e.clientX - o.drag.x;
          o.drag.x = e.clientX;
          o.drag.moved += Math.abs(dx);
          if (o.drag.moved < 6) return;
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.setPointerCapture(e.pointerId);
          o.touched = true;
          o.target = null;
          const d = (dx / Math.max(e.currentTarget.clientWidth, 700)) * 2.6;
          o.v = clamp(o.v * 0.6 + d * 60 * 0.4, -7, 7);
          o.rot += d;
          paint();
        }}
        onPointerUp={() => setTimeout(() => (m.current.drag = null))}
        onPointerCancel={() => (m.current.drag = null)}
        onClickCapture={(e) => {
          if ((m.current.drag?.moved ?? 0) >= 6) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
      >
        {ALL.map((p, i) => (
          <a
            key={p.slug}
            ref={(el) => {
              cards.current[i] = el;
            }}
            href={p.to}
            className={s.card}
            data-front={i === front}
            style={style(i, 0)}
            draggable={false}
            aria-label={`${p.name}, ${p.kind}`}
            onFocus={(e) => e.currentTarget.matches(":focus-visible") && go(i)}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey) return;
              e.preventDefault();
              if (i === front || e.detail === 0) router.push(p.to);
              else go(i);
            }}
          >
            <Emblem slug={p.slug} />
            <span className={s.veil} style={{ opacity: veil(i, 0) }} />
          </a>
        ))}
      </div>
      <div className={s.caption}>
        <button type="button" onClick={() => turn(-1)} aria-label="previous project">
          ←
        </button>
        <a
          href={ALL[front].to}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey) return;
            e.preventDefault();
            router.push(ALL[front].to);
          }}
        >
          <strong>{ALL[front].name}</strong> <span>{ALL[front].kind}</span>
        </a>
        <button type="button" onClick={() => turn(1)} aria-label="next project">
          →
        </button>
      </div>
    </div>
  );
}
