import { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Easing, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ease, go, mix } from "@/lib/film";
import { drawFace } from "../face/draw";
import { PHONE_EYES } from "../face/motion";
import { act, LENGTH, T } from "./act";

import { Build, Home, Map, Pika, Skydive } from "./scenes";

// A day with eve, each thing one short beat: hello, lights, music, the Mac, places, code, Pika, a ticket, goodnight.
export { LENGTH } from "./act";
const INK = "#0b0b0f";
/** The room's colour: each one spreads from the message that asked for it. */
const ROOMS: [at: number, colour: string, from: "top" | "bottom"][] = [
  [0, "#000000", "top"], [T.lit, "#ffab1a", "top"], [T.beat, "#ff3d6e", "bottom"], [T.page - 6, "#37a7ff", "bottom"], [T.map - 6, "#00a38d", "bottom"],
  [T.rows - 6, "#15171c", "bottom"], [T.home - 6, "#6a35ff", "bottom"], [T.drive - 8, "#ff6a1a", "bottom"], [T.sale - 6, "#2c5bff", "bottom"], [T.dark, "#000000", "bottom"],
];
const ASKS: [at: number, until: number, words: string][] = [
  [T.lights, T.lit + 6, "turn on the lights"], [T.music, T.beat + 4, "play something good"], [T.dive, T.page, "book us a skydive"], [T.okay, T.booked, "yes!"],
  [T.place, T.map, "where was that ramen place?"], [T.build, T.rows, "is my code done?"], [T.film, T.home, "movie night!"], [T.pika, T.drive - 2, "let me drive pika"],
  [T.price, T.sale - 2, "are those tickets any cheaper?"], [T.yes, T.got + 2, "yes, get them"], [T.night, T.dark + 8, "goodnight eve"],
];
const SAYS: [at: number, until: number, words: string][] = [[T.hello, T.lights - 6, "hey! nice to meet you."], [T.pin + 2, T.place + 84, "right here. you loved it."], [T.green, T.build + 82, "yep, all green."]];
/** Where the eyes sit (shares of the width and height) and their size, from each moment on. */
const SEATS = (narrow: boolean): [at: number, x: number, y: number, k: number][] => [
  [0, 0.5, 0.37, 1], [T.page - 4, 0.5, 0.15, 0.5], [T.hover, narrow ? 0.27 : 0.34, 0.15, 0.5], [T.place - 8, 0.5, 0.37, 1],
  [T.rows - 4, narrow ? 0.5 : 0.27, narrow ? 0.18 : 0.38, narrow ? 0.66 : 0.78], [T.film - 4, 0.5, 0.37, 1], [T.home - 2, 0.5, 0.48, 0.62], [T.pika - 4, 0.5, 0.3, 0.9], [T.price - 4, 0.5, 0.37, 1],
];

export default function Film() {
  const f = useCurrentFrame() / 2;
  const { width: w, height: h } = useVideoConfig();
  const narrow = w < h * 1.2;
  const pop = (at: number, damping = 14) => (f < at ? 0 : spring({ frame: f - at, fps: 30, config: { damping, stiffness: 190, mass: 0.7 } }));
  const room = ROOMS.findLastIndex(([at]) => f >= at);
  const spread = room ? go(f, ROOMS[room][0], ROOMS[room][0] + 20, Easing.bezier(0.6, 0, 0.15, 1)) : 1;
  const text = narrow ? 84 : 124;
  const low = h * 0.8; // where words live

  return (
    <AbsoluteFill style={{ background: ROOMS[Math.max(0, room - 1)][1], overflow: "hidden", color: "#fff", fontWeight: 500, letterSpacing: "-0.045em" }}>
      <AbsoluteFill style={{ background: ROOMS[room][1], clipPath: spread < 1 ? `circle(${spread * 125}% at 50% ${ROOMS[room][2] === "top" ? "-6%" : "80%"})` : undefined }} />
      <Bars f={f} w={w} h={h} />
      <Price f={f} h={h} size={narrow ? 225 : 350} low={low} />
      <Map f={f} w={w} h={h} />
      <Skydive f={f} w={w} h={h} narrow={narrow} />
      <Build f={f} w={w} h={h} narrow={narrow} />
      <Home f={f} w={w} h={h} narrow={narrow} />
      <Pika f={f} w={w} h={h} />
      <Eyes f={f} w={w} h={h} k={narrow ? 3.2 : 3.9} narrow={narrow} />

      {SAYS.map(([at, until, words]) => f >= at && f < until + 8 && (
        <div key={words} style={{ position: "absolute", left: 0, right: 0, top: low, height: 0, display: "flex", justifyContent: "center", alignItems: "center", columnGap: "0.24em", fontSize: narrow ? text * 0.92 : text, lineHeight: 1, whiteSpace: "nowrap", opacity: 1 - go(f, until, until + 8) }}>
          {words.split(" ").map((word, i) => {
            const t = pop(at + i * 4.5, 12);
            return <span key={i} style={{ transform: `translateY(${(1 - t) * 60}px) scale(${mix(0.6, 1, t)})`, opacity: Math.min(1, t * 2) }}>{word}</span>;
          })}
        </div>
      ))}

      {ASKS.map(([at, until, words]) => {
        if (f < at || f > until + 10) return null;
        const t = pop(at);
        const gone = go(f, until, until + 10, Easing.in(Easing.cubic));
        return (
          <div key={words} style={{ position: "absolute", left: words === "yes!" && !narrow ? w * 0.56 : 0, right: 0, top: words === "yes!" && narrow ? h * 0.9 : low, height: 0, display: "flex", justifyContent: "center", alignItems: "center" }}>
            <div style={{ padding: `${text * 0.32}px ${text * 0.52}px ${text * 0.36}px`, borderRadius: text, background: words === "yes!" ? INK : "#fff", color: words === "yes!" ? "#fff" : INK, fontSize: narrow ? text * 0.66 : text * 0.8, lineHeight: 1, whiteSpace: "nowrap", boxShadow: "0 24px 60px rgb(0 0 0 / .22)", transform: `translateY(${(1 - t) * 330}px) scale(${mix(0.7, 1, t) * (1 - gone)})` }}>
              {words}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
}

function Eyes({ f, w, h, k, narrow }: { f: number; w: number; h: number; k: number; narrow: boolean }) {
  const seats = SEATS(narrow), i = seats.findLastIndex(([at]) => f >= at), to = seats[i], from = seats[Math.max(0, i - 1)];
  const t = go(f, to[0], to[0] + 18, ease), [x, y, size] = [1, 2, 3].map((j) => mix(from[j], to[j], t));
  const ref = useRef<HTMLCanvasElement>(null);
  const box = { w: 300 * k, h: 190 * k };
  useLayoutEffect(() => {
    const c = ref.current!;
    const ctx = c.getContext("2d")!;
    ctx.setTransform(1.6, 0, 0, 1.6, 0, 0);
    drawFace(ctx, act(f), PHONE_EYES, k, box.w, box.h);
  });
  return <canvas ref={ref} width={box.w * 1.6} height={box.h * 1.6} style={{ position: "absolute", left: w * x - box.w / 2, top: h * y - box.h / 2, width: box.w, height: box.h, transform: `scale(${size})` }} />;
}

/** The music, as tall bars behind eve. */
function Bars({ f, w, h }: { f: number; w: number; h: number }) {
  const show = go(f, T.beat + 4, T.beat + 22, ease) * (1 - go(f, T.dive + 6, T.page, ease));
  if (show <= 0) return null;
  const n = Math.round(w / 118);
  const step = w / n;
  return (
    <AbsoluteFill>
      {Array.from({ length: n }, (_, i) => {
        const beat = Math.abs(Math.sin(((f - T.beat) / 15) * Math.PI + (i % 3) * 0.5));
        const wave = 0.5 + 0.5 * Math.sin(i * 1.9 + f * 0.13) * Math.cos(i * 0.7 - f * 0.08);
        const tall = h * (0.1 + 0.34 * wave + 0.2 * beat * (0.4 + 0.6 * wave)) * show;
        return <div key={i} style={{ position: "absolute", left: i * step + step * 0.14, width: step * 0.72, bottom: -step, height: tall + step, borderRadius: step, background: i % 4 === 1 ? "#ffd23c" : i % 4 === 3 ? "#ffffff" : "#ff8fab" }} />;
      })}
    </AbsoluteFill>
  );
}

/** A ticket price eve has been watching. Nothing is bought until someone says yes. */
function Price({ f, h, size, low }: { f: number; h: number; size: number; low: number }) {
  if (f < T.sale - 4 || f > T.dark + 14) return null;
  const inn = spring({ frame: f - T.sale + 4, fps: 30, config: { damping: 15, stiffness: 130, mass: 0.8 } });
  const fall = go(f, T.sale + 14, T.low, Easing.bezier(0.5, 0, 0.1, 1));
  const aside = go(f, T.yes - 4, T.yes + 10, ease);
  const gone = go(f, T.night - 8, T.night + 4, ease);
  const got = f >= T.got;
  const hit = f < T.low ? 0 : Math.exp(-(f - T.low) / 5) * Math.sin((f - T.low) * 1.1);
  const back = got ? spring({ frame: f - T.got, fps: 30, config: { damping: 11, stiffness: 190, mass: 0.7 } }) : 0;
  const away = aside * (1 - back) + gone;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: low, height: 0, display: "flex", justifyContent: "center", alignItems: "center", fontSize: size, lineHeight: 1, letterSpacing: "-0.065em", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap", transform: `translateY(${(1 - inn) * h * 0.5 + away * h * 0.5}px) scale(${1 + hit * 0.16})` }}>
      {got ? "got them" : `$${Math.round(mix(240, 86, fall))}`}
    </div>
  );
}
