"use client";
import { useEffect, useRef, useState, type RefObject } from "react";

/** True while the element is on screen (plus margin). Pause all work when false. */
export function useInView<T extends Element>(margin = "0px"): [RefObject<T | null>, boolean] {
  const ref = useRef<T>(null);
  const [inView, set] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => set(e.isIntersecting), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [margin]);
  return [ref, inView];
}

function useMedia(query: string) {
  const [match, set] = useState(false);
  useEffect(() => {
    const m = matchMedia(query);
    const on = () => set(m.matches);
    on();
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, [query]);
  return match;
}
export const useReducedMotion = () => useMedia("(prefers-reduced-motion: reduce)");
/** True on a device whose main pointer is a mouse or trackpad. */
export const useFinePointer = () => useMedia("(hover: hover) and (pointer: fine)");

/** Calls `frame(seconds, delta)` each animation frame while `on`. `frame` may close over fresh state. */
export function useFrame(frame: (t: number, dt: number) => void, on: boolean) {
  const cb = useRef(frame);
  useEffect(() => {
    cb.current = frame;
  });
  useEffect(() => {
    if (!on) return;
    let raf = 0;
    let last = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (document.hidden) return;
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
      last = now;
      cb.current(now / 1000, dt);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [on]);
}

/** Critically damped follow: feels physical, never overshoots, frame-rate independent. */
export const damp = (from: number, to: number, lambda: number, dt: number) => from + (to - from) * (1 - Math.exp(-lambda * dt));
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
