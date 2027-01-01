"use client";
import { ViewTransition } from "react";
import { useInView } from "@/lib/hooks";
import Talk from "./Talk";
import s from "./world.module.css";

export default function Opening() {
  const [box, active] = useInView<HTMLDivElement>();
  return (
    <ViewTransition name="world-eve" share="morph" default="none">
      <div ref={box} className={s.opening}>
        <Talk active={active} />
      </div>
    </ViewTransition>
  );
}
