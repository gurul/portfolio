import { ROWS, STEP, TOP_LAT } from "./land";

export type Spin = { yaw: number; pitch: number; toYaw: number; toPitch: number };
type Dot = { x: number; y: number; z: number; lit: boolean };
const RAD = Math.PI / 180;

// Seattle is a city; the other three mark the middle of the country, not a hub.
export const PLACES = [
  { name: "Seattle", lat: 47.61, lon: -122.33 },
  { name: "Germany", lat: 51.2, lon: 10.4 },
  { name: "India", lat: 22.5, lon: 79.5 },
  { name: "China", lat: 35.5, lon: 103.5 },
];

const point = (lat: number, lon: number) => {
  const c = Math.cos(lat * RAD);
  return { x: c * Math.sin(lon * RAD), y: Math.sin(lat * RAD), z: c * Math.cos(lon * RAD) };
};

export const DOTS: Dot[] = ROWS.flatMap((row, r) =>
  [...row].flatMap((ch, i) => (ch === "." ? [] : [{ ...point(TOP_LAT - r * STEP, -180 + ((i + (r % 2 ? 0.5 : 0)) * 360) / row.length), lit: ch !== "#" }])),
);

function turn(p: { x: number; y: number; z: number }, yaw: number, pitch: number) {
  const [sy, cy, sp, cp] = [Math.sin(yaw * RAD), Math.cos(yaw * RAD), Math.sin(pitch * RAD), Math.cos(pitch * RAD)];
  const x = p.x * cy + p.z * sy;
  const z = p.z * cy - p.x * sy;
  return { x, y: p.y * cp - z * sp, z: p.y * sp + z * cp };
}

/** Where a place sits on the canvas; z below 0 is round the back. */
export function place(lat: number, lon: number, spin: Spin, size: number) {
  const p = turn(point(lat, lon), spin.yaw, spin.pitch);
  return { x: size / 2 + (p.x * size) / 2, y: size / 2 - (p.y * size) / 2, z: p.z };
}

/** Turns the short way round so the place faces you. */
export function turnTo(spin: Spin, { lat, lon }: { lat: number; lon: number }) {
  const away = ((((-lon - spin.yaw) % 360) + 540) % 360) - 180;
  spin.toYaw = spin.yaw + away;
  spin.toPitch = lat * 0.62;
}

export function drawGlobe(ctx: CanvasRenderingContext2D, size: number, dots: Dot[], spin: Spin) {
  const r = size / 2;
  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = "#0a4cb0";
  ctx.beginPath();
  ctx.arc(r, r, r, 0, 7);
  ctx.fill();
  const plain = new Path2D();
  const lit = new Path2D();
  for (const d of dots) {
    const p = turn(d, spin.yaw, spin.pitch);
    if (p.z < 0.04) continue;
    const s = r * (d.lit ? 0.0135 : 0.0105) * (0.35 + 0.65 * p.z);
    const path = d.lit ? lit : plain;
    path.moveTo(r + p.x * r + s, r - p.y * r);
    path.arc(r + p.x * r, r - p.y * r, s, 0, 7);
  }
  ctx.fillStyle = "#8fbaff";
  ctx.fill(plain);
  ctx.fillStyle = "#ffffff";
  ctx.fill(lit);
}
