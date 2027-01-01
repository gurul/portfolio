"use client";
import LiveSite from "@/components/LiveSite";
import type { SceneProps } from "@/lib/types";

export default function Thumb({ active }: SceneProps) {
  return <LiveSite src="https://heylily.vercel.app" title="heyLily" active={active} />;
}
