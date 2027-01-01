"use client";
import { useInView } from "@/lib/hooks";
import Thumb from "./Thumb";
import s from "./handyman.module.css";

export default function Opening() {
  const [ref, active] = useInView<HTMLDivElement>();
  return (
    <div ref={ref} className={s.opening}>
      <Thumb active={active} />
    </div>
  );
}
