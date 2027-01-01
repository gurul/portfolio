import { ROWS, STEP, TOP_LAT } from "./land";

export type Spin = { yaw: number; pitch: number; toYaw: number; toPitch: number };
type Point = { x: number; y: number; z: number };
const RAD = Math.PI / 180;

const point = (lat: number, lon: number): Point => {
  const c = Math.cos(lat * RAD);
  return { x: c * Math.sin(lon * RAD), y: Math.sin(lat * RAD), z: c * Math.cos(lon * RAD) };
};

/** Cities with a Global Shapers hub, home first, in the order the globe visits them. */
export const HUBS = (
  [["Seattle", 47.61, -122.33], ["Fortaleza", -3.73, -38.53], ["Lagos", 6.52, 3.38], ["Rome", 41.9, 12.5], ["Cairo", 30.04, 31.24], ["Nairobi", -1.29, 36.82], ["Mumbai", 19.08, 72.88], ["Sydney", -33.87, 151.21]] as const
).map(([name, lat, lon]) => ({ name, lat, lon, at: point(lat, lon) }));

const LAND: Point[] = ROWS.flatMap((row, r) => [...row].flatMap((ch, i) => (ch === "." ? [] : [point(TOP_LAT - r * STEP, -180 + ((i + (r % 2 ? 0.5 : 0)) * 360) / row.length)])));

function turner({ yaw, pitch }: Spin) {
  const [sy, cy, sp, cp] = [Math.sin(yaw * RAD), Math.cos(yaw * RAD), Math.sin(pitch * RAD), Math.cos(pitch * RAD)];
  return (p: Point) => {
    const x = p.x * cy + p.z * sy;
    const z = p.z * cy - p.x * sy;
    return { x, y: p.y * cp - z * sp, z: p.y * sp + z * cp };
  };
}

/** A way along the ground from a to b, lifted off it in the middle. */
function flight(a: Point, b: Point, u: number): Point {
  const angle = Math.acos(Math.min(1, a.x * b.x + a.y * b.y + a.z * b.z));
  const [p, q] = [Math.sin((1 - u) * angle) / Math.sin(angle), Math.sin(u * angle) / Math.sin(angle)];
  const up = 1 + 0.13 * angle * Math.sin(Math.PI * u);
  return { x: (a.x * p + b.x * q) * up, y: (a.y * p + b.y * q) * up, z: (a.z * p + b.z * q) * up };
}

/** `at` is the hub being visited, `go` how far the flight there has got, `beat` seconds since it landed. */
export function drawGlobe(ctx: CanvasRenderingContext2D, size: number, spin: Spin, at: number, go: number, beat: number) {
  const r = (size / 2) * 0.86; // room for a flight to rise past the edge
  const c = size / 2;
  const turn = turner(spin);
  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = "#0a4ab8";
  ctx.beginPath();
  ctx.arc(c, c, r, 0, 7);
  ctx.fill();

  const dots = new Path2D();
  for (const d of LAND) {
    const p = turn(d);
    if (p.z < 0.03) continue;
    const s = r * 0.0115 * (0.35 + 0.65 * p.z);
    dots.moveTo(c + p.x * r + s, c - p.y * r);
    dots.arc(c + p.x * r, c - p.y * r, s, 0, 7);
  }
  ctx.fillStyle = "#7fb0ff";
  ctx.fill(dots);

  // every flight so far on this trip, the newest still being drawn
  ctx.lineCap = "round";
  for (let i = 1; i <= at; i++) {
    const until = i === at ? go : 1;
    ctx.strokeStyle = i === at ? "#ffffff" : "#b9d4ff";
    ctx.lineWidth = r * (i === at ? 0.016 : 0.01);
    ctx.beginPath();
    let down = false;
    for (let k = 0; k <= 48; k++) {
      const u = (k / 48) * until;
      const p = turn(flight(HUBS[i - 1].at, HUBS[i].at, u));
      const seen = p.z > 0 || p.x * p.x + p.y * p.y > 1;
      if (seen && down) ctx.lineTo(c + p.x * r, c - p.y * r);
      else if (seen) ctx.moveTo(c + p.x * r, c - p.y * r);
      down = seen;
    }
    ctx.stroke();
  }

  HUBS.forEach((hub, i) => {
    const p = turn(hub.at);
    if (p.z < 0.05) return;
    const x = c + p.x * r;
    const y = c - p.y * r;
    const here = i === at && go >= 1;
    if (here) {
      for (const late of [0, 0.35]) {
        const t = ((beat - late) % 2.2) / 1.3;
        if (beat < late || t > 1) continue;
        ctx.strokeStyle = `rgb(255 255 255 / ${0.9 * (1 - t)})`;
        ctx.lineWidth = r * 0.012;
        ctx.beginPath();
        ctx.arc(x, y, r * (0.03 + 0.15 * (1 - (1 - t) ** 3)), 0, 7);
        ctx.stroke();
      }
    }
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(x, y, r * (here ? 0.034 + 0.02 * Math.exp(-beat * 5) : 0.02), 0, 7);
    ctx.fill();
  });
}
