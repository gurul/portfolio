"use client";
import { useEffect, useRef } from "react";
import { useInView, useReducedMotion } from "@/lib/hooks";
import s from "./about.module.css";

/** The real evening sky of January 30, 2006, every star in its true place. */
export default function Sky() {
  const [ref, inView] = useInView<HTMLCanvasElement>("200px");
  const reduced = useReducedMotion();
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => {
    if (!inView || !ref.current) return;
    let off = false;
    const canvas = ref.current;
    import("@/lib/starfield").then(({ startStarfield }) => {
      if (!off) stop.current = startStarfield(canvas, reduced);
    });
    return () => {
      off = true;
      stop.current?.();
      stop.current = null;
    };
  }, [inView, reduced, ref]);
  return <canvas ref={ref} className={s.sky} aria-hidden="true" />;
}
