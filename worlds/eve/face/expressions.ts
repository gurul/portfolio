// eve's expressions, ported from Eve Link (ios/EveLink/Shared/FaceExpression.swift), which took them from the
// robot's firmware. Heights, widths and offsets are in the robot's own pixels: an eye at rest is 96 x 96.

export type Mood = "idle" | "listening" | "thinking" | "speaking";

export const LABELS = [
  "calm", "happy", "curious", "affection", "surprised", "sad", "worried", "skeptical", "frustrated", "excited",
  "wink", "laughing", "sleepy", "confused", "sheepish", "relieved", "proud", "flattered",
] as const;
export type Label = (typeof LABELS)[number];

type Lid = "none" | "smile" | "droop" | "brow" | "flat" | "droopSmile";
type Style = {
  left: number; right: number; width: number; radius: number; lid: Lid;
  /** seconds between blinks */
  blink: number;
  /** the outer eye grows when the pair looks to its side */
  curious?: boolean;
  /** how far the lid comes in, 1 is the robot's full mood */
  depth?: number;
  blinkShut?: number;
  easeIn?: number;
};

const S = (left: number, right: number, width: number, radius: number, lid: Lid, blink: number, more: Partial<Style> = {}): Style =>
  ({ left, right, width, radius, lid, blink, ...more });

const STYLES: Record<Label, Style> = {
  calm: S(96, 96, 96, 22, "none", 3),
  happy: S(86, 86, 96, 22, "smile", 3),
  curious: S(100, 88, 96, 22, "none", 3, { curious: true }),
  affection: S(76, 76, 100, 32, "smile", 5, { curious: true }),
  surprised: S(110, 110, 84, 36, "none", 5),
  sad: S(72, 72, 92, 22, "droop", 5),
  worried: S(102, 94, 90, 26, "droop", 2, { curious: true }),
  skeptical: S(58, 96, 94, 18, "none", 4, { curious: true }),
  frustrated: S(70, 70, 94, 16, "brow", 2),
  excited: S(110, 110, 104, 26, "smile", 1),
  wink: S(96, 96, 96, 26, "none", 4),
  laughing: S(94, 94, 100, 22, "smile", 3, { depth: 1.4, easeIn: 40 }),
  sleepy: S(40, 40, 96, 18, "flat", 6, { blinkShut: 0.4 }),
  confused: S(100, 88, 92, 22, "none", 3),
  sheepish: S(78, 78, 92, 22, "flat", 2),
  relieved: S(86, 86, 98, 26, "droopSmile", 4),
  proud: S(80, 80, 100, 24, "smile", 3, { depth: 0.5 }),
  flattered: S(66, 66, 100, 28, "smile", 4, { depth: 0.8 }),
};

/** One label's shape as shares of the eye at rest, and how far each lid is in. */
export function shape(label: Label | null) {
  const s = STYLES[label ?? "calm"];
  const d = s.depth ?? 1;
  return {
    left: s.left / 96, right: s.right / 96, wide: s.width / 96, corner: s.radius / 22,
    smile: s.lid === "smile" ? d : s.lid === "droopSmile" ? 0.7 * d : 0,
    droop: s.lid === "droop" ? d : s.lid === "droopSmile" ? 0.5 * d : 0,
    brow: s.lid === "brow" ? d : 0,
    flat: s.lid === "flat" ? d : 0,
    blink: s.blink, curious: !!s.curious, blinkShut: s.blinkShut ?? 0.11, easeIn: s.easeIn ?? 12,
  };
}

export type Mark = {
  kind: "z" | "question" | "sweat" | "sparkle" | "blush";
  at: "aboveRight" | "aboveCentre" | "outerLeft" | "outerRight" | "underLeft" | "underRight";
  dx: number; dy: number; size: number; scale: number; angle: number;
};
const mark = (kind: Mark["kind"], at: Mark["at"], size: number, more: Partial<Mark> = {}): Mark =>
  ({ kind, at, size, dx: 0, dy: 0, scale: 1, angle: 0, ...more });

/** A value along timed keys: held at both ends, eased between neighbours. */
export function track(t: number, keys: [number, number][]) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [a, from] = keys[i - 1];
    const [b, to] = keys[i];
    if (t < b) {
      const u = (t - a) / (b - a);
      return from + (to - from) * u * u * (3 - 2 * u);
    }
  }
  return keys[keys.length - 1][1];
}

/** What the expression adds `t` seconds after it showed: height changes, its own gaze, quick moves and marks. */
export type Pose = {
  left: number; right: number; gaze: { x: number; y: number } | null; jx: number; jy: number;
  closed: number; shut: number; blinks: boolean; marks: Mark[];
};

const SWAPS: [number, number][] = [[0.5, 1], [0.62, -1], [1, -1], [1.12, 1], [1.5, 1], [1.62, -1], [2, -1]];
const TAU = Math.PI * 2;

export function pose(label: Label, seconds: number, still: boolean): Pose {
  const s = STYLES[label];
  const t = Math.max(seconds, 0);
  const p: Pose = { left: s.left, right: s.right, gaze: null, jx: 0, jy: 0, closed: 0, shut: 0, blinks: true, marks: [] };
  switch (label) {
    case "wink":
      // a small wide-eyed lift, a dip as the lid comes down, then the eye springs open a little too far
      if (still) break;
      p.left = track(t, [[0, 96], [0.1, 106], [0.24, 90], [0.72, 90], [0.88, 102], [1.06, 96]]);
      p.right = track(t, [[0, 96], [0.1, 106], [0.24, 96], [0.72, 96], [0.9, 108], [1.08, 96]]);
      p.jy = track(t, [[0, 0], [0.1, -5], [0.24, 5], [0.4, 2], [0.72, 2], [0.88, -3], [1.06, 0]]);
      p.blinks = t > 1.3;
      break;
    case "laughing":
      p.blinks = false;
      if (!still) p.jy = t < 1.2 ? -4 * Math.sin(TAU * 5 * t) : -2 * Math.sin(TAU * 2 * (t - 1.2));
      break;
    case "sleepy": {
      const phase = still ? 1 : t % 2.5;
      p.gaze = { x: 0, y: still ? 6 : track(t, [[0, 0], [4, 6]]) };
      if (!still) p.left = p.right = track(phase, [[1.78, 40], [2.38, 24], [2.5, 40]]);
      p.marks = [zee(phase, 14, still, 0), zee(still ? 0.3 : phase - 0.4, 20, still, 16)];
      break;
    }
    case "confused":
      if (still) {
        p.marks = [mark("question", "aboveCentre", 22, { angle: -5 })];
        break;
      }
      p.left = track(t, [[0, 104], ...SWAPS.map(([at, side]): [number, number] => [at, side > 0 ? 104 : 80]), [2.15, 100]]);
      p.right = track(t, [[0, 80], ...SWAPS.map(([at, side]): [number, number] => [at, side > 0 ? 80 : 104]), [2.15, 88]]);
      p.gaze = { x: track(t, [[0, 0], [0.12, -8], [0.5, -8], [0.62, 8], [1, 8], [1.12, -8], [1.5, -8], [1.62, 8], [2, 8], [2.15, 0]]), y: 0 };
      p.marks = [mark("question", "aboveCentre", 22, {
        scale: track(t, [[0.2, 0], [0.32, 1.15], [0.42, 1]]),
        angle: track(t, [[0, -10], ...SWAPS.map(([at, side]): [number, number] => [at, -10 * side]), [2.15, -5]]),
      })];
      break;
    case "sheepish": {
      const away = still ? 1 : track(t, [[0, 0], [0.25, 1], [2, 1], [2.12, 0], [2.3, 0], [2.45, 1]]);
      p.gaze = { x: 14 * away, y: 10 * away };
      if (!still && t < 1) p.jx = 2 * Math.sin(TAU * 2 * t);
      p.marks = [mark("sweat", "outerRight", 15, still ? { dy: 6 } : { dy: track(t, [[0.15, 0], [1.15, 6]]), scale: track(t, [[0, 0], [0.15, 1]]) })];
      break;
    }
    case "relieved":
      if (still) { p.gaze = { x: 0, y: 6 }; break; }
      p.closed = track(t, [[0, 0], [0.25, 1], [0.35, 1], [0.7, 0]]);
      p.gaze = { x: 0, y: track(t, [[0, 0], [0.35, 4], [0.7, 0], [0.9, 0], [1.9, 6]]) };
      p.blinks = t >= 0.7;
      break;
    case "proud": {
      const grow = still ? 1 : t < 0.15 ? 0 : track((t - 0.15) % 1.75, [[0, 0], [0.2, 1], [1.2, 1], [1.4, 0]]);
      p.gaze = { x: 0, y: still ? -8 : track(t, [[0.1, 0], [0.5, -8]]) };
      if (!still) {
        if (t < 0.3) p.jy = -4 * Math.sin((Math.PI * t) / 0.3);
        p.shut = track(t, [[1.5, 0], [1.6, 1], [1.7, 1], [1.8, 0]]);
        p.blinks = t >= 1.8;
      }
      p.marks = [mark("sparkle", "outerLeft", 12, { scale: grow }), mark("sparkle", "outerRight", 12, { scale: grow })];
      break;
    }
    case "flattered": {
      const grow = still ? 1 : track(t, [[0, 0], [0.3, 1]]);
      p.gaze = { x: 0, y: still ? 8 : track(t, [[0, 0], [0.4, 8]]) };
      if (!still) p.jx = 3 * Math.sin(TAU * t);
      p.marks = [mark("blush", "underLeft", 20, { dx: -16, dy: 4, scale: grow }), mark("blush", "underRight", 20, { dx: 16, dy: 4, scale: grow })];
      break;
    }
  }
  return p;
}

/** One sleepy z, `age` seconds into its rise. */
function zee(age: number, size: number, still: boolean, start: number): Mark {
  const life = 2.1;
  const a = Math.min(Math.max(age, 0), life) / life;
  const scale = still ? 1 : age < 0 || age > life ? 0 : track(age, [[0, 0], [0.2, 1], [1.6, 1], [life, 0]]);
  return mark("z", "aboveRight", size, { dx: start + 12 * a, dy: -22 * a, scale });
}
