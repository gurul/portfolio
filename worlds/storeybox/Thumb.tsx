"use client";
import Player from "@/components/Film";
import Film, { LENGTH } from "./film/Film";

/** One visit to the booth, from the question to the story playing back. */
export default function Thumb() {
  return <Player film={Film} length={LENGTH} poster={250} name="storeybox" />;
}
