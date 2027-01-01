"use client";
import { useRef } from "react";
import frames from "@/lib/cheetah.json";
import { useFrame, useInView, useReducedMotion } from "@/lib/hooks";
import s from "./about.module.css";

export default function Cheetah() {
  const [ref, inView] = useInView<HTMLPreElement>();
  const reduced = useReducedMotion();
  const last = useRef(3);
  useFrame((t) => {
    const f = Math.floor(t * 12) % frames.length;
    if (f === last.current || !ref.current) return;
    last.current = f;
    ref.current.textContent = frames[f];
  }, inView && !reduced);
  return (
    <pre ref={ref} className={s.cheetah} aria-hidden="true">
      {frames[3]}
    </pre>
  );
}
