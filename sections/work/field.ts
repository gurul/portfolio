// The dot field: one fixed set of dots that is handed a new drawing at a time.
// Each dot chases its place with a critically damped spring, so it eases in,
// never overshoots and ends perfectly still. When nothing moves, nothing draws.
import { KEY, type Dot } from "./shapes/kit";
import { draw } from "./roles";

const ACCENT = "#2438ff";
const SHADES = 16;
const PALETTE = Array.from({ length: SHADES }, (_, i) => {
  const t = i / (SHADES - 1);
  const mix = (a: number, b: number) => Math.round(a + (b - a) * t);
  return `rgb(${mix(11, 214)} ${mix(11, 214)} ${mix(12, 219)})`;
});
/** how far paths bow out to the side, as a share of the distance travelled */
const BOW = 0.42;
const SWEEP = 0.38;

type Frame = { x: number; y: number; w: number; h: number };

export class Field {
  private ctx: CanvasRenderingContext2D;
  private n = 0;
  private frame: Frame = { x: 0, y: 0, w: 1, h: 1 };
  private width = 0;
  private height = 0;
  private index = -2;
  private live: { pitch: number; rest: number } | null = null;
  private clock = 0;
  private still = false;
  // m is the spring, p is what is drawn: p trails m a touch, which rounds off every start
  private mx = new Float32Array(0);
  private my = new Float32Array(0);
  private vx = new Float32Array(0);
  private vy = new Float32Array(0);
  private px = new Float32Array(0);
  private py = new Float32Array(0);
  private pr = new Float32Array(0);
  private ps = new Float32Array(0);
  private ph = new Float32Array(0);
  private tr = new Float32Array(0);
  private goal: Dot[] = [];
  private next: Dot[] = [];
  private delay = new Float32Array(0);
  private waiting = new Uint8Array(0);
  private pointer = { x: 0, y: 0, on: false, force: 0 };
  private head = 0;

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext("2d")!;
  }

  /** Size in CSS pixels; `frame` is the part of the canvas a drawing may fill. */
  layout(width: number, height: number, frame: Frame) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(width * dpr);
    this.canvas.height = Math.round(height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.width = width;
    this.height = height;
    this.frame = frame;
    const n = frame.w < 520 ? 1300 : 2000;
    if (n !== this.n) this.allocate(n);
    const i = this.index;
    this.index = -2;
    this.show(i === -2 ? -1 : i, 1, true);
  }

  private allocate(n: number) {
    this.n = n;
    for (const k of ["mx", "my", "vx", "vy", "px", "py", "pr", "ps", "ph", "tr", "delay"] as const) this[k] = new Float32Array(n);
    this.waiting = new Uint8Array(n);
    this.goal = new Array(n);
    this.next = new Array(n);
  }

  /** Take on drawing `index`. `dir` sets which side the change sweeps in from. */
  show(index: number, dir: number, instant = false) {
    if (index === this.index || !this.n) return;
    this.index = index;
    const { x: ox, y: oy, w, h } = this.frame;
    const shape = draw(index, { w, h, n: this.n });
    this.live = shape.live ?? null;
    this.head = ox + w * (shape.live?.rest ?? 0.5);
    const place = (d: Dot): Dot => ({ ...d, x: d.x + ox, y: d.y + oy });
    const ink = fit(shape.ink, this.n - KEY).map(place);
    const key = shape.key.map(place);

    // pair every dot with the nearest sensible place, from wherever it is now
    const from = { x: this.px, y: this.py };
    if (instant) for (let i = 0; i < this.n; i++) this.next[i] = i < ink.length ? ink[i] : key[i - ink.length];
    else {
      pair(from, range(0, ink.length), ink, range(0, ink.length), 0, this.next);
      pair(from, range(ink.length, this.n), key, range(0, KEY), ink.length, this.next);
    }
    this.clock = 0;
    this.still = false;
    for (let i = 0; i < this.n; i++) {
      const t = this.next[i];
      const across = (t.x - ox) / w;
      this.delay[i] = SWEEP * (dir > 0 ? across : 1 - across) + ((i * 0.618) % 1) * 0.07;
      this.waiting[i] = 1;
      if (!instant) continue;
      this.goal[i] = t;
      this.waiting[i] = 0;
      this.mx[i] = this.px[i] = t.x;
      this.my[i] = this.py[i] = t.y;
      this.vx[i] = this.vy[i] = 0;
      this.pr[i] = this.tr[i] = t.r;
      this.ps[i] = t.s;
      this.ph[i] = t.hole ?? 0;
    }
  }

  point(x: number, y: number) {
    this.pointer.x = x;
    this.pointer.y = y;
    this.pointer.on = true;
    this.still = false;
  }
  release() {
    this.pointer.on = false;
    this.still = false;
  }

  step(dt: number) {
    if (this.still || !this.n) return;
    this.clock += dt;
    const { pointer, live, frame } = this;
    const W = 5.6;
    const decay = Math.exp(-W * dt);
    const trail = 1 - Math.exp(-15 * dt);
    const fade = 1 - Math.exp(-6 * dt);
    pointer.force += ((pointer.on ? 1 : 0) - pointer.force) * (1 - Math.exp(-8 * dt));
    if (pointer.force < 0.002 && !pointer.on) pointer.force = 0;

    // on the voice note the pointer scrubs the playhead
    let headMoves = false;
    if (live) {
      const want = pointer.on ? Math.min(frame.x + frame.w, Math.max(frame.x, pointer.x)) : this.head;
      headMoves = Math.abs(want - this.head) > 0.1;
      this.head += (want - this.head) * (1 - Math.exp(-12 * dt));
    }
    const reach = Math.min(130, Math.min(frame.w, frame.h) * 0.24);
    const push = reach * 0.2 * pointer.force;
    const mid = frame.y + frame.h / 2;
    const inks = this.n - KEY;
    let most = 0;

    for (let i = 0; i < this.n; i++) {
      if (this.waiting[i]) {
        most = 1;
        if (this.clock >= this.delay[i]) {
          const t = this.next[i];
          const dx = t.x - this.mx[i];
          const dy = t.y - this.my[i];
          // a sideways nudge that the spring takes back: the path becomes an arc
          this.vx[i] += -dy * BOW * W * 0.9;
          this.vy[i] += dx * BOW * W * 0.9;
          this.goal[i] = t;
          this.waiting[i] = 0;
        }
      }
      const g = this.goal[i];
      const ax = this.mx[i] - g.x;
      const ay = this.my[i] - g.y;
      const cx = this.vx[i] + W * ax;
      const cy = this.vy[i] + W * ay;
      this.mx[i] = g.x + (ax + cx * dt) * decay;
      this.my[i] = g.y + (ay + cy * dt) * decay;
      this.vx[i] = (this.vx[i] - W * cx * dt) * decay;
      this.vy[i] = (this.vy[i] - W * cy * dt) * decay;

      let x = this.mx[i];
      let y = this.my[i];
      let s = g.s;
      if (live && !this.waiting[i]) {
        const d = x - this.head;
        if (i >= inks) x = this.mx[i] - g.x + this.head;
        else {
          const near = Math.exp(-((d / (live.pitch * 6)) ** 2));
          y = mid + (y - mid) * (1 + near * (0.12 + 0.5 * pointer.force));
          x += Math.sign(d) * live.pitch * 1.1 * Math.exp(-((d / (live.pitch * 2.6)) ** 2));
          s = d < 0 ? 0 : 0.78;
        }
      } else if (push > 0.01) {
        const ex = x - pointer.x;
        const ey = y - pointer.y;
        const d = Math.hypot(ex, ey);
        if (d < reach && d > 0.01) {
          const k = (push * (1 - d / reach) ** 2) / d;
          x += ex * k * 2;
          y += ey * k * 2;
        }
      }
      const mxv = x - this.px[i];
      const myv = y - this.py[i];
      this.px[i] += mxv * trail;
      this.py[i] += myv * trail;
      this.pr[i] += (g.r - this.pr[i]) * fade;
      this.ps[i] += (s - this.ps[i]) * fade;
      this.ph[i] += ((g.hole ?? 0) - this.ph[i]) * fade;
      most = Math.max(most, Math.abs(mxv), Math.abs(myv), Math.abs(ax), Math.abs(ay), Math.abs(g.r - this.pr[i]) * 4, Math.abs(s - this.ps[i]) * 4);
    }
    this.paint();
    if (most < 0.03 && !headMoves && (pointer.on ? pointer.force > 0.99 : pointer.force === 0)) this.still = true;
  }

  private paint() {
    const { ctx, px, py, pr, ps, ph, n } = this;
    const inks = n - KEY;
    ctx.clearRect(0, 0, this.width, this.height);
    const trays: number[][] = Array.from({ length: SHADES }, () => []);
    for (let i = 0; i < inks; i++) if (pr[i] > 0.12) trays[Math.min(SHADES - 1, Math.max(0, Math.round(ps[i] * (SHADES - 1))))].push(i);
    const stamp = (ids: Iterable<number>, scale?: Float32Array) => {
      ctx.beginPath();
      for (const i of ids) {
        const r = scale ? pr[i] * scale[i] : pr[i];
        if (r < 0.1) continue;
        ctx.moveTo(px[i] + r, py[i]);
        ctx.arc(px[i], py[i], r, 0, 6.2832);
      }
      ctx.fill();
    };
    for (let k = SHADES - 1; k >= 0; k--) {
      if (!trays[k].length) continue;
      ctx.fillStyle = PALETTE[k];
      stamp(trays[k]);
    }
    const keys = range(inks, n);
    ctx.fillStyle = ACCENT;
    stamp(keys);
    ctx.fillStyle = "#fff";
    stamp(range(0, n).filter((i) => ph[i] > 0.03), ph);
  }
}

const range = (a: number, b: number) => Array.from({ length: b - a }, (_, i) => a + i);

/** Exactly `count` dots: spares tuck themselves, at no size, behind dots already there. */
function fit(dots: Dot[], count: number): Dot[] {
  if (dots.length > count) return range(0, count).map((i) => dots[Math.floor((i * dots.length) / count)]);
  const spare = count - dots.length;
  return dots.concat(range(0, spare).map((i) => ({ ...dots[Math.floor((i * dots.length) / spare)], r: 0 })));
}

/** Split both sets in half along the longer side, again and again, until each dot has
 *  one place. Close to the least total travel, so neighbours move together. */
function pair(from: { x: Float32Array; y: Float32Array }, a: number[], to: Dot[], b: number[], base: number, out: Dot[]) {
  if (a.length === 1) {
    out[a[0]] = to[b[0]];
    return;
  }
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const i of b) {
    const d = to[i];
    if (d.x < x0) x0 = d.x;
    if (d.x > x1) x1 = d.x;
    if (d.y < y0) y0 = d.y;
    if (d.y > y1) y1 = d.y;
  }
  const axis = x1 - x0 >= y1 - y0 ? "x" : "y";
  const line = from[axis];
  a.sort((i, j) => line[i] - line[j]);
  b.sort((i, j) => to[i][axis] - to[j][axis]);
  const half = a.length >> 1;
  pair(from, a.slice(0, half), to, b.slice(0, half), base, out);
  pair(from, a.slice(half), to, b.slice(half), base, out);
}
