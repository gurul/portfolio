"use client";
import Player from "@/components/Film";
import Film, { LENGTH } from "./film/Film";

/** Handyman helping someone through a website. */
export default function Thumb() {
  return <Player film={Film} length={LENGTH} poster={290} name="handyman" />;
}
