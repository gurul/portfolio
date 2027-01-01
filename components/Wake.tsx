"use client";
import { useEffect } from "react";

/** Touch screens have no hover, so a thumbnail plays its move while it is mid-screen. */
export default function Wake() {
  useEffect(() => {
    if (matchMedia("(hover: hover)").matches) return;
    const io = new IntersectionObserver((seen) => seen.forEach((e) => e.target.parentElement?.setAttribute("data-front", String(e.isIntersecting))), { rootMargin: "-32% 0px" });
    document.querySelectorAll("a > .tile").forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, []);
  return null;
}
