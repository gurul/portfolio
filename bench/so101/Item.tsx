"use client";
import { useEffect, useRef } from "react";
import type { SceneProps } from "@/lib/types";
export default function Item({ active }: SceneProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    (async () => {
      const [{ createStage }, { loadArm }] = await Promise.all([import("./stage"), import("./model")]);
      const arm = await loadArm("/media/so101/arm.bin");
      const c = ref.current!;
      const s = createStage(c);
      s.scene.add(arm.root);
      s.resize(c.clientWidth, c.clientHeight);
      s.cube.position.set(0.25, -0.05, 0.0116);
      const w = window as any;
      w.pose = (q: any) => { arm.pose(q); s.render(); };
      w.stage = s;
      arm.pose([0, 0, 0, 0, 0, 0]);
      s.mark(0.25, -0.05, 0.6, 1);
      s.render();
    })();
  }, []);
  return <canvas ref={ref} style={{ width: "100%", height: "100%" }} data-active={active} />;
}
