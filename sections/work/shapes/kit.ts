// Shared vocabulary for the drawings. Every drawing is a set of dots in pixel
// space inside a w by h box. `key` dots carry the accent colour: there are
// always exactly 30, and they are the same 30 dots from the first job to the last.

export type Dot = {
  x: number;
  y: number;
  r: number;
  /** 0 is ink, 1 is the lightest grey */
  s: number;
  /** open centre, 0 to 1 */
  hole?: number;
};
export type Shape = { ink: Dot[]; key: Dot[] };
export type Box = { w: number; h: number; n: number };
export type Build = (box: Box) => Shape;

export const KEY = 30;
export const TAU = Math.PI * 2;
export const DEG = Math.PI / 180;

export const INK = 0;
export const SOFT = 0.5;
export const FAINT = 0.8;

/** Small seeded generator, so every visitor gets the same drawing. */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type P = readonly [number, number];

/** `n` dots evenly spaced along a polyline, ends included (or not, when closed). */
export function along(path: readonly P[], n: number, closed = false): [number, number][] {
  const pts = closed ? [...path, path[0]] : path;
  const len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = len[len.length - 1];
  const out: [number, number][] = [];
  let k = 1;
  for (let i = 0; i < n; i++) {
    const d = (total * i) / (closed ? n : Math.max(1, n - 1));
    while (k < pts.length - 1 && len[k] < d) k++;
    const t = (d - len[k - 1]) / (len[k] - len[k - 1] || 1);
    out.push([pts[k - 1][0] + (pts[k][0] - pts[k - 1][0]) * t, pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * t]);
  }
  return out;
}

export function lengthOf(path: readonly P[], closed = false) {
  let d = 0;
  for (let i = 1; i < path.length; i++) d += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
  if (closed) d += Math.hypot(path[0][0] - path[path.length - 1][0], path[0][1] - path[path.length - 1][1]);
  return d;
}

/** Rounded rectangle as a closed polyline. */
export function roundRect(x: number, y: number, w: number, h: number, r: number): [number, number][] {
  const out: [number, number][] = [];
  const corner = (cx: number, cy: number, from: number) => {
    for (let i = 0; i <= 8; i++) {
      const a = (from + (i / 8) * 90) * DEG;
      out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
  };
  corner(x + w - r, y + r, -90);
  corner(x + w - r, y + h - r, 0);
  corner(x + r, y + h - r, 90);
  corner(x + r, y + r, 180);
  return out;
}

export function inside(poly: readonly P[], x: number, y: number) {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

/** Evenly packed disc: centre first, then rings of 6, 12, 18... */
export function disc(cx: number, cy: number, rings: number, pitch: number): [number, number][] {
  const out: [number, number][] = [[cx, cy]];
  for (let k = 1; k <= rings; k++)
    for (let i = 0; i < k * 6; i++) {
      const a = (i / (k * 6)) * TAU + k * 0.26;
      out.push([cx + Math.cos(a) * k * pitch, cy + Math.sin(a) * k * pitch]);
    }
  return out;
}
