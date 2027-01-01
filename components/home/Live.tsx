"use client";
import { useInView } from "@/lib/hooks";
import Communities from "@/sections/communities/Communities";
import Work from "@/sections/work/Work";

/** Work history and communities: server-rendered text, paused while off screen. */
export default function Live() {
  const [work, workOn] = useInView<HTMLDivElement>();
  const [people, peopleOn] = useInView<HTMLDivElement>();
  return (
    <>
      <div ref={work}>
        <Work active={workOn} />
      </div>
      <div ref={people}>
        <Communities active={peopleOn} />
      </div>
    </>
  );
}
