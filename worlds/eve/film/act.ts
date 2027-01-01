// What eve's face does through the film, worked out once from start to end so any frame can be drawn on its own.
import type { Label } from "../face/expressions";
import { FaceMotion, PHONE_EYES, type Frame, type Input } from "../face/motion";

export const LENGTH = 640;
/** When each thing happens, in thirtieths of a second. */
export const T = { hello: 14, lights: 92, lit: 118, music: 186, beat: 212, price: 300, sale: 326, low: 372, yes: 424, got: 446, night: 500, dark: 524, shut: 598 };

/** What eve feels from each moment on. */
const FEEL: [number, Label][] = [
  [0, "calm"], [8, "surprised"], [T.hello + 6, "excited"], [T.lights + 4, "curious"], [T.lit, "surprised"], [T.lit + 24, "happy"],
  [T.music + 4, "curious"], [T.beat, "laughing"], [T.price + 4, "curious"], [T.low, "surprised"], [T.low + 14, "excited"],
  [T.yes + 4, "curious"], [T.got, "wink"], [T.got + 24, "proud"], [T.night + 4, "flattered"], [T.dark + 6, "sleepy"],
];
/** Where eve looks, in points from straight ahead. */
const LOOK: [number, number, number][] = [
  [0, 0, 0], [T.hello + 44, 10, -4], [T.hello + 62, 0, 0], [T.lights + 2, 0, 13], [T.lit, 0, -22], [T.lit + 20, -18, -8], [T.lit + 36, 16, -6], [T.lit + 50, 0, 2],
  [T.music + 2, 0, 13], [T.beat, 0, 0], [T.price + 2, 0, 13], [T.sale, 0, 12], [T.low + 12, 0, 0], [T.yes + 2, 0, 13], [T.got, 0, 0], [T.night + 2, 0, 12], [T.dark + 6, 0, 0],
];
const SPEAKS: [number, number][] = [[T.hello + 4, T.hello + 40], [T.low + 16, T.low + 40]];

const now = <K extends [number, ...unknown[]]>(list: K[], f: number) => list.findLastIndex(([at]) => f >= at);

let frames: Frame[] | null = null;
/** eve's face at thirtieth `f`. */
export function act(f: number) {
  frames ??= play();
  return frames[Math.max(0, Math.min(frames.length - 1, Math.round(f * 2)))];
}

function play() {
  let seed = 11;
  const face = new FaceMotion(PHONE_EYES, () => (seed = (seed * 16807) % 2147483647) / 2147483647);
  const all: Frame[] = [];
  const sing = (f: number) => f >= T.beat && f < T.price - 6;
  for (let i = 0; i < LENGTH * 2; i++) {
    const f = i / 2;
    const at = now(FEEL, f);
    const [, x, y] = LOOK[now(LOOK, f)];
    const talking = SPEAKS.some(([a, b]) => f >= a && f < b);
    const input: Input = { mood: talking ? "speaking" : "idle", level: talking ? Math.max(0, Math.sin(f * 0.5)) : 0, expression: { id: at + 1, label: FEEL[at][1] }, look: { x, y }, still: false };
    face.step(f / 30 - 1 / 120, 1 / 120, input);
    const frame = face.step(f / 30, 1 / 120, input);
    if (sing(f)) {
      // two bars of head bobbing, on the beat
      const b = ((f - T.beat) / 15) * Math.PI;
      frame.y -= Math.abs(Math.sin(b)) * 14 - 6;
      frame.x += Math.sin(b / 2) * 20;
    }
    // eyes open at the start and close at the end, so the loop is one blink
    const lid = Math.min(f / 9, 1) * Math.min(1, Math.max(0, (T.shut + 14 - f) / 14));
    frame.left = Math.max(0.04, frame.left * lid);
    frame.right = Math.max(0.04, frame.right * lid);
    if (lid < 1) frame.flat = 0;
    all.push(frame);
  }
  return all;
}
