"use client";
import Player from "@/components/Film";
import Film, { LENGTH } from "./film/Film";

/** A day with eve. */
export default function Thumb() {
  return <Player film={Film} length={LENGTH} poster={50} name="eve" />;
}
