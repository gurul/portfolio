"use client";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useReducedMotion } from "@/lib/hooks";
import Eyes, { type Point } from "./face/Eyes";
import type { Label } from "./face/expressions";
import s from "./talk.module.css";

type Line = [feeling: Label, words: string];

const HELLO: Line[] = [
  ["excited", "hey! nice to meet you."],
  ["happy", "I'm eve. I live on Guru's Mac."],
  ["curious", "is that your cursor? I can't stop looking at it."],
  ["proud", "I do the lights, the music, and the boring errands."],
  ["skeptical", "I'll never buy anything without your yes."],
  ["sleepy", "I also watch ticket prices. all night."],
  ["wink", "go on, poke me."],
];
const POKES: Line[] = [
  ["surprised", "oh! hi."],
  ["laughing", "haha, stop, that tickles."],
  ["flattered", "okay, I like you."],
  ["confused", "wait, was that a yes?"],
  ["sheepish", "I was definitely not napping."],
  ["affection", "come back any time."],
];
const TOUCH = "I can see you there. hello.";

/** eve, just the eyes: says hello, chats in short lines, watches the pointer, and reacts to a poke. */
export default function Talk({ active }: { active: boolean }) {
  const still = useReducedMotion();
  const pointer = useRef<Point | null>(null);
  const away = useRef<ReturnType<typeof setTimeout>>(undefined);
  const pokes = useRef(0);
  const next = useRef(1);
  const [now, setNow] = useState<{ id: number; line: Line }>({ id: 0, line: HELLO[0] });
  const [typed, setTyped] = useState(0);
  const [feeling, words] = now.line;
  const speaking = active && !still && typed < words.length;

  useEffect(() => {
    if (!active || still) return;
    if (typed < words.length) {
      const id = setTimeout(() => setTyped(typed + 1), typed === 0 ? 350 : /[.,!?]/.test(words[typed - 1]) ? 240 : 36);
      return () => clearTimeout(id);
    }
    const id = setTimeout(() => {
      let line = HELLO[next.current % HELLO.length];
      if (line[0] === "curious" && !matchMedia("(hover: hover)").matches) line = ["curious", TOUCH];
      next.current++;
      setNow((was) => ({ id: was.id + 1, line }));
      setTyped(0);
    }, 2300);
    return () => clearTimeout(id);
  }, [active, still, typed, words]);

  const poke = () => {
    const line = POKES[pokes.current++ % POKES.length];
    setNow((was) => ({ id: was.id + 1, line }));
    setTyped(0);
  };
  const see = (e: PointerEvent) => {
    clearTimeout(away.current);
    pointer.current = { x: e.clientX, y: e.clientY };
    if (e.pointerType !== "mouse") away.current = setTimeout(() => (pointer.current = null), 1800);
  };
  useEffect(() => () => clearTimeout(away.current), []);

  return (
    <button type="button" className={s.talk} onClick={poke} onPointerMove={see} onPointerDown={see}
      onPointerLeave={(e) => e.pointerType === "mouse" && (pointer.current = null)} aria-label="poke eve">
      <Eyes active={active} mood={speaking ? "speaking" : "idle"} expression={{ id: now.id, label: feeling }} pointer={pointer} className={s.eyes} />
      <span className={s.words} aria-hidden="true">
        {still ? words : words.slice(0, typed)}
        {!still && <i>{words.slice(typed)}</i>}
      </span>
    </button>
  );
}
