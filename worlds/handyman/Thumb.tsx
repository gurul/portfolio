"use client";
import Reel from "@/components/Reel";
import { useInView } from "@/lib/hooks";
import { HANDYMAN } from "@/lib/reels";

/** Handyman at work on a real shop, recorded in use. */
export default function Thumb() {
  const [ref, active] = useInView<HTMLDivElement>("-10% 0px");
  return (
    <div ref={ref}>
      <Reel slug="handyman" name="handyman" active={active} clips={HANDYMAN} look="teal" />
    </div>
  );
}
