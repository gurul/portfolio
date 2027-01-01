// What eve's face does through the film, worked out once from start to end so any frame can be drawn on its own.
import type { Label } from "../face/expressions";
import { FaceMotion, PHONE_EYES, type Frame, type Input } from "../face/motion";

export const LENGTH = 1066;
/** When each thing happens, in thirtieths of a second. */
export const T = {
  hello: 14, lights: 86, lit: 110, music: 160, beat: 184, dive: 262, page: 286, pick: 312, hover: 328, okay: 340, booked: 358,
  place: 388, map: 410, pin: 440, build: 480, rows: 502, green: 540, film: 570, home: 592, on: 606, pika: 664, drive: 686,
  price: 756, sale: 782, low: 826, yes: 862, got: 884, night: 930, dark: 954, shut: 1024,
};

/** What eve feels from each moment on. */
const FEEL: [number, Label][] = [
  [0, "calm"], [8, "surprised"], [T.hello + 6, "excited"], [T.lights + 4, "curious"], [T.lit, "surprised"], [T.lit + 20, "happy"],
  [T.music + 4, "curious"], [T.beat, "laughing"], [T.dive + 4, "surprised"], [T.page, "curious"], [T.hover, "skeptical"], [T.booked, "excited"],
  [T.place + 4, "curious"], [T.pin, "proud"], [T.build + 4, "curious"], [T.green, "happy"], [T.film + 4, "surprised"], [T.home, "curious"], [T.on + 36, "proud"], [T.pika + 4, "excited"], [T.drive + 46, "laughing"],
  [T.price + 4, "curious"], [T.low, "surprised"], [T.low + 14, "excited"], [T.yes + 4, "curious"], [T.got, "wink"], [T.night + 4, "flattered"], [T.dark + 6, "sleepy"],
];
/** Where eve looks, in points from straight ahead. */
const LOOK: [number, number, number][] = [
  [0, 0, 0], [T.hello + 40, 10, -4], [T.hello + 58, 0, 0], [T.lights + 2, 0, 13], [T.lit, 0, -22], [T.lit + 18, -16, -8], [T.lit + 32, 0, 2],
  [T.music + 2, 0, 13], [T.beat, 0, 0], [T.dive + 2, 0, 13], [T.page + 4, -12, 14], [T.pick + 6, 14, 15], [T.hover + 4, 0, 0], [T.okay + 2, 0, 15], [T.booked, 0, 0],
  [T.place + 2, 0, 13], [T.map + 4, -18, 8], [T.pin - 8, 18, -2], [T.pin + 12, 0, 0], [T.build + 2, 0, 13], [T.rows + 2, 20, -4], [T.rows + 18, 20, 6], [T.green, 0, 0],
  [T.film + 2, 0, 13], [T.on - 4, -22, -10], [T.on + 6, 22, -10], [T.on + 16, -22, 12], [T.on + 26, 22, 12], [T.on + 38, 0, 0],
  [T.pika + 2, 0, 13], [T.drive, -24, 12], [T.drive + 16, -10, 15], [T.drive + 28, 8, 15], [T.drive + 44, 24, 12], [T.drive + 62, 0, 0],
  [T.price + 2, 0, 13], [T.low + 12, 0, 0], [T.yes + 2, 0, 13], [T.got, 0, 0], [T.night + 2, 0, 12], [T.dark + 6, 0, 0],
];
const SPEAKS: [number, number][] = [[T.hello + 4, T.hello + 38], [T.hover + 4, T.okay], [T.pin + 4, T.pin + 26], [T.green + 2, T.green + 18], [T.low + 14, T.low + 30]];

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
  const sing = (f: number) => f >= T.beat && f < T.dive - 4;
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
