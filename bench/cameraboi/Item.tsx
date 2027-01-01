"use client";
import type { SceneProps } from "@/lib/types";
export default function Item({ active }: SceneProps) {
  return <div data-active={active}>cameraboi</div>;
}
