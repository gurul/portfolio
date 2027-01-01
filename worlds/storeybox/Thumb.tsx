"use client";
import LiveSite from "@/components/LiveSite";
import type { SceneProps } from "@/lib/types";

export default function Thumb({ active }: SceneProps) {
  return <LiveSite src="https://booth.storeybox.co" title="the booth site" active={active} />;
}
