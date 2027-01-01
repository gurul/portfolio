"use client";
import type { SceneProps } from "@/lib/types";
import Talk from "./Talk";

export default function Thumb({ active }: SceneProps) {
  return <Talk active={active} />;
}
