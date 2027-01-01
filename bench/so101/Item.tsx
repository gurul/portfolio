"use client";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useFrame, useReducedMotion } from "@/lib/hooks";
import type { SceneProps } from "@/lib/types";
import type { Drive } from "./drive";
import type { Stage } from "./stage";
import s from "./Item.module.css";

const START = { x: 0.235, y: -0.075 };

type Scene = { stage: Stage; drive: Drive; pose: (q: Drive["q"]) => void };

export default function Item({ active }: SceneProps) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<Scene | null>(null);
  const press = useRef({ x: 0, y: 0 });
  const dirty = useRef(true);
  const [ready, setReady] = useState(false);
  const [holding, setHolding] = useState(false);
  const still = useReducedMotion();

  useEffect(() => {
    let gone = false;
    let clean = () => {};
    (async () => {
      const [{ createStage }, { loadArm }, { createDrive }] = await Promise.all([import("./stage"), import("./model"), import("./drive")]);
      const arm = await loadArm("/media/so101/arm.bin");
      if (gone || !canvas.current || !box.current) return arm.dispose();
      const stage = createStage(canvas.current);
      stage.scene.add(arm.root);
      const drive = createDrive(arm.joints, stage.cube, START);
      scene.current = { stage, drive, pose: arm.pose };
      const ro = new ResizeObserver(([e]) => {
        stage.resize(e.contentRect.width, e.contentRect.height);
        dirty.current = true;
      });
      ro.observe(box.current);
      clean = () => {
        ro.disconnect();
        arm.dispose();
        stage.dispose();
        scene.current = null;
      };
      setReady(true);
    })().catch(() => {}); // no WebGL or no model: the poster stays
    return () => {
      gone = true;
      clean();
    };
  }, []);

  useFrame((_, dt) => {
    const { stage, drive, pose } = scene.current!;
    if (!drive.moving && !dirty.current) return;
    dirty.current = false;
    drive.update(dt, still);
    pose(drive.q);
    const at = drive.spot();
    stage.mark(at.x, at.y, drive.holding && !drive.busy ? 0.75 : 0, 1);
    stage.render();
    if (drive.holding !== holding) setHolding(drive.holding);
  }, ready && active);

  const steer = (e: PointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    scene.current?.drive.point(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2, scene.current.stage.camera);
  };
  const act = () => scene.current?.drive.act();

  return (
    <div className={s.root}>
      <div
        ref={box}
        className={s.stage}
        data-ready={ready}
        onPointerMove={steer}
        onPointerDown={(e) => {
          press.current = { x: e.clientX, y: e.clientY };
          steer(e);
        }}
        onPointerUp={(e) => Math.hypot(e.clientX - press.current.x, e.clientY - press.current.y) < 10 && act()}
      >
        <img src="/media/so101/poster.webp" alt="my SO-101 robot arm on a green cutting mat, reaching toward an orange cube" width={1260} height={700} />
        <canvas ref={canvas} aria-hidden="true" />
      </div>
      <p className={s.line}>
        <button
          type="button"
          disabled={!ready}
          onClick={act}
          onKeyDown={(e) => {
            const by = { ArrowLeft: [-0.12, 0], ArrowRight: [0.12, 0], ArrowUp: [0, 0.02], ArrowDown: [0, -0.02] }[e.key];
            if (!by) return;
            e.preventDefault();
            scene.current?.drive.nudge(by[0], by[1]);
          }}
        >
          {holding ? "put it down" : "pick up the cube"}
        </button>
        <span>it follows your pointer. click to grip.</span>
      </p>
    </div>
  );
}
