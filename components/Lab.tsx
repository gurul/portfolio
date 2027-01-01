"use client";
import type { ComponentType } from "react";
import { useInView } from "@/lib/hooks";
import type { SceneProps } from "@/lib/types";

/** Development stage: renders a scene in the box it will get on the real page. */
export default function Lab({ scene: Scene, h = "min(92svh, 900px)", w = "100%", bg = "transparent", bare = false }: { scene: ComponentType<SceneProps>; h?: string; w?: string; bg?: string; bare?: boolean }) {
  const [ref, inView] = useInView<HTMLDivElement>("200px");
  return (
    <main style={{ padding: bare ? 0 : 12, background: bg, minHeight: "100svh" }}>
      <div ref={ref} style={bare ? undefined : { height: h, width: w, maxWidth: "100%", margin: "0 auto", borderRadius: "var(--radius)", overflow: "hidden", position: "relative" }}>
        <Scene active={inView} />
      </div>
    </main>
  );
}
