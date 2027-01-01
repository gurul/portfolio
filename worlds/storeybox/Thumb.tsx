"use client";
import Reel from "@/components/Reel";
import { useInView } from "@/lib/hooks";
import { BOOTH } from "@/lib/reels";

/** The real booth site, recorded in use, with the live one a click away. */
export default function Thumb() {
  const [ref, active] = useInView<HTMLDivElement>("-10% 0px");
  return (
    <div ref={ref}>
      <Reel slug="storeybox" name="the booth site" active={active} chapters={BOOTH} live="https://booth.storeybox.co" />
    </div>
  );
}
