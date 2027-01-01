"use client";
import Reel from "@/components/Reel";
import { useInView } from "@/lib/hooks";
import { BOOTH } from "@/lib/reels";

/** The real booth site, recorded in use. */
export default function Thumb() {
  const [ref, active] = useInView<HTMLDivElement>("-10% 0px");
  return (
    <div ref={ref}>
      <Reel slug="storeybox" name="the booth site" active={active} clips={BOOTH} shape="8 / 5" />
    </div>
  );
}
