// Where everything on the bench lies, and the one camera that the cards (CSS) and the arm (WebGL) share.
// World: metres, x toward the viewer, y to the right, z up, the arm's base at the origin.
import type { BenchSlug } from "@/lib/content";

export type Spot = { slug: BenchSlug; x: number; y: number };
/** A card, and the unit the bench's CSS is laid out in: this many CSS pixels to a metre. */
export const CARD = { w: 0.108, h: 0.135 };
export const UNIT = 1600;

const ORDER: BenchSlug[] = ["pika", "gencad", "knob", "hwlog", "cameraboi", "leap"];
// wide: dealt in an arc around the arm. tall: two rows of three in front of it.
const ARC = [[0.085, -0.332], [0.212, -0.202], [0.277, -0.068], [0.277, 0.068], [0.212, 0.202], [0.085, 0.332]];
const ROWS = [[0.162, -0.128], [0.162, 0], [0.162, 0.128], [0.342, -0.128], [0.342, 0], [0.342, 0.128]];

export type View = { tall: boolean; sign: number[]; spots: Spot[]; eye: number[]; at: number[]; fov: number; matrix: string };

export function createView(w: number, h: number): View {
  const aspect = w / h;
  const tall = aspect < 0.95;
  const spots = (tall ? ROWS : ARC).map(([x, y], i) => ({ slug: ORDER[i], x, y }));
  const at = tall ? [0.15, 0, 0.16] : [0.13, 0, 0.126];
  const lift = ((tall ? 50 : 41) * Math.PI) / 180;
  const fov = 24;
  const high = Math.max(tall ? 0.6 : 0.62, (tall ? 0.42 : 0.92) / aspect); // metres of bench the frame shows, top to bottom
  const away = high / 2 / Math.tan((fov * Math.PI) / 360);
  const eye = [at[0] + away * Math.cos(lift), at[1], at[2] + away * Math.sin(lift)];

  // The camera as a CSS matrix. Local x runs right (world y), local y toward you (world x), local z up.
  const f = [-Math.cos(lift), 0, -Math.sin(lift)];
  const u = [-Math.sin(lift), 0, Math.cos(lift)];
  const F = h / 2 / Math.tan((fov * Math.PI) / 360);
  const row = (v: number[]) => [v[1], v[0], v[2]].map((n) => n / UNIT).concat(-(v[0] * eye[0] + v[1] * eye[1] + v[2] * eye[2]));
  const depth = row(f);
  const right = row([0, 1, 0]);
  const up = row(u);
  const X = depth.map((d, i) => (F * right[i] + (w / 2) * d) / away);
  const Y = depth.map((d, i) => (-F * up[i] + (h / 2) * d) / away);
  const Z = [0, 0, 0, 400]; // nearer things end up with more, which is all the browser needs to sort them
  const W = depth.map((d) => d / away);
  const matrix = `matrix3d(${[0, 1, 2, 3].flatMap((c) => [X[c], Y[c], Z[c], W[c]]).map((n) => +n.toFixed(9)).join(",")})`;
  const sign = tall ? [-0.01, -0.19] : [-0.02, -0.225]; // where the arm's own name is printed
  return { tall, sign, spots, eye, at, fov, matrix };
}
