import { isLand } from "../land";
import { DEG, FAINT, INK, KEY, SOFT, TAU, along, disc, lengthOf, seeded, type Build, type Dot } from "./kit";

/** Before the first job: a plain, even field. */
export const field: Build = ({ w, h, n }) => {
  const pitch = Math.sqrt((w * h) / n);
  const cols = Math.round(w / pitch);
  const rows = Math.round(h / pitch);
  const ink: Dot[] = [];
  const key: Dot[] = [];
  const r = Math.max(1, pitch * 0.11);
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const dot = { x: ((i + 0.5) / cols) * w, y: ((j + 0.5) / rows) * h, r, s: SOFT };
      const a = Math.floor((i * 6) / cols);
      const b = Math.floor((j * 5) / rows);
      const first = Math.floor(((a + 0.5) * cols) / 6) === i && Math.floor(((b + 0.5) * rows) / 5) === j;
      (first && key.length < KEY ? key : ink).push(dot);
    }
  return { ink, key };
};

/** ATLAS: one collision, seen end on. Inner tracker, calorimeter, eightfold muon chambers. */
export const collision: Build = ({ w, h, n }) => {
  const R = Math.min(w, h) / 2;
  const cx = w / 2;
  const cy = h / 2;
  const fine = n > 1600;
  const ink: Dot[] = [];
  const at = (rad: number, a: number, r: number, s: number) => ink.push({ x: cx + Math.cos(a) * rad * R, y: cy + Math.sin(a) * rad * R, r: r * R, s });

  const ring = (rad: number, count: number, r: number, s: number) => {
    for (let i = 0; i < count; i++) at(rad, (i / count) * TAU, r, s);
  };
  ring(0.1, 20, 0.0038, SOFT);
  ring(0.16, 32, 0.0038, SOFT);
  ring(0.4, fine ? 120 : 84, 0.0042, SOFT);

  // curvature is signed; higher means a softer particle that curls harder
  const jets: [number, number][] = [];
  for (const d of [-13, -7.5, -3, 1.5, 6, 12]) jets.push([-38 + d, d * 0.07]);
  for (const d of [-11, -5, 0, 5.5, 12]) jets.push([151 + d, -d * 0.08]);
  const soft: [number, number][] = [
    [-96, 1.9], [-70, -2.4], [8, 2.6], [34, -1.7], [92, 2.2], [116, -2.9], [196, 2.1], [222, -1.8], [248, 3.0], [-118, -3.4],
  ];
  const hits: number[] = [];
  const step = fine ? 0.0225 : 0.03;
  for (const [deg, k] of [...jets, ...soft]) {
    const a0 = deg * DEG;
    for (let d = step * 1.5; d < 1.1; d += step) {
      const lx = k ? Math.sin(k * 2 * d) / (k * 2) : d;
      const ly = k ? (1 - Math.cos(k * 2 * d)) / (k * 2) : 0;
      const rad = Math.hypot(lx, ly);
      const ang = a0 + Math.atan2(ly, lx);
      if (rad > 0.4) {
        hits.push(ang);
        break;
      }
      if (Math.abs(k * 2 * d) > 5.2) break;
      at(rad, ang, 0.0078, INK);
    }
  }

  // calorimeter: a cell swells and darkens where a track lands in it
  const sectors = fine ? 88 : 60;
  const layers = fine ? 6 : 5;
  for (let l = 0; l < layers; l++)
    for (let i = 0; i < sectors; i++) {
      const a = ((i + 0.5) / sectors) * TAU;
      let e = 0;
      for (const hit of hits) {
        const off = Math.abs(Math.atan2(Math.sin(a - hit), Math.cos(a - hit)));
        e = Math.max(e, Math.exp(-((off / 0.055) ** 2)) * (1 - (l / layers) * 0.85));
      }
      at(0.47 + (l / (layers - 1)) * 0.14, a, 0.0052 + e * 0.0085, FAINT * (1 - e));
    }

  // muon chambers: flat panels, large and small sectors overlapping
  const across = fine ? 11 : 8;
  for (const [rad, half] of [[0.74, 0.148], [0.855, 0.172], [0.97, 0.196]])
    for (let sct = 0; sct < 16; sct++) {
      const a = (sct / 16) * TAU;
      const small = sct % 2 === 1;
      const out = rad - (small ? 0.03 : 0);
      for (let i = 0; i < across; i++) {
        const t = (i / (across - 1)) * 2 - 1;
        const lateral = t * half * (small ? 0.82 : 1);
        at(Math.hypot(out, lateral), a + Math.atan2(lateral, out), 0.0055, SOFT);
      }
    }

  // the accent: one muon, the only thing that crosses every layer
  const key: Dot[] = [];
  for (let i = 0; i < KEY; i++) {
    const d = 0.03 + (i / (KEY - 1)) * 0.985;
    const k = 0.34;
    const lx = Math.sin(k * d) / k;
    const ly = (1 - Math.cos(k * d)) / k;
    const a = 62 * DEG + Math.atan2(ly, lx);
    const rad = Math.hypot(lx, ly) * R;
    key.push({ x: cx + Math.cos(a) * rad, y: cy + Math.sin(a) * rad, r: 0.0125 * R, s: INK });
  }
  return { ink, key };
};

/** Encode AI: two crowds the same size, two doors that are not. */
export const gate: Build = ({ w, h }) => {
  const LEFT = 26;
  const ROWS = 14;
  const GAP = 5;
  const COLS = LEFT + 2 + KEY;
  const p = Math.min(w / COLS, h / (ROWS * 2 + GAP + 4));
  const x0 = (w - COLS * p) / 2 + p / 2;
  const y0 = (h - (ROWS * 2 + GAP - 1) * p) / 2;
  const r = p * 0.34;
  const ink: Dot[] = [];
  const key: Dot[] = [];
  const narrow = ROWS + GAP + Math.floor(ROWS / 2);

  for (let block = 0; block < 2; block++)
    for (let j = 0; j < ROWS; j++)
      for (let i = 0; i < LEFT; i++) {
        const grow = Math.min(1, 0.3 + (i / LEFT) * 1.1);
        ink.push({ x: x0 + i * p, y: y0 + (j + block * (ROWS + GAP)) * p, r: r * grow, s: INK, hole: block ? 0.62 : 0 });
      }
  for (let j = 1; j < ROWS - 1; j++) for (let i = 0; i < KEY; i++) ink.push({ x: x0 + (i + LEFT + 2) * p, y: y0 + j * p, r, s: INK });
  for (let i = 0; i < KEY; i++) key.push({ x: x0 + (i + LEFT + 2) * p, y: y0 + narrow * p, r, s: INK, hole: 0.5 });

  const wall = x0 + (LEFT + 0.5) * p;
  for (let y = -2; y <= ROWS * 2 + GAP + 1; y += 0.5) {
    const wide = y > 0.25 && y < ROWS - 1.25;
    if (wide || Math.abs(y - narrow) < 0.75) continue;
    ink.push({ x: wall, y: y0 + y * p, r: p * 0.2, s: INK });
  }
  return { ink, key };
};

// Robinson projection, every five degrees of latitude.
const PX = [1, 0.9986, 0.9954, 0.99, 0.9822, 0.973, 0.96, 0.9427, 0.9216, 0.8962, 0.8679, 0.835, 0.7986, 0.7597, 0.7186, 0.6732, 0.6213, 0.5722, 0.5322];
const PY = [0, 0.062, 0.124, 0.186, 0.248, 0.31, 0.372, 0.434, 0.4958, 0.5571, 0.6176, 0.6769, 0.7346, 0.7903, 0.8435, 0.8936, 0.9394, 0.9761, 1];
const lerpAt = (table: number[], f: number) => {
  const i = Math.min(table.length - 2, Math.floor(f));
  return table[i] + (table[i + 1] - table[i]) * (f - i);
};
const robinson = (lat: number, lon: number): [number, number] => {
  const f = Math.abs(lat) / 5;
  return [0.8487 * lerpAt(PX, f) * lon * DEG, -1.3523 * lerpAt(PY, f) * Math.sign(lat)];
};

/** MIT IMES: every landmass, with a ring around Cambridge, Massachusetts. */
export const world: Build = ({ w, h, n }) => {
  const [, top] = robinson(78, 0);
  const [, bottom] = robinson(-55, 0);
  const west = robinson(0, -170)[0];
  const east = robinson(0, 180)[0];
  const k = Math.min(w / (east - west), h / (bottom - top));
  const ox = (w - (east - west) * k) / 2 - west * k;
  const oy = (h - (bottom - top) * k) / 2 - top * k;
  // land fills about a third of the frame, which sets the spacing for n dots
  let pitch = Math.sqrt(((east - west) * (bottom - top) * k * k * 0.31) / (n * 0.94));
  const sample = () => {
    const out: [number, number][] = [];
    const rowH = pitch * 0.866;
    for (let j = 0; oy + top * k + j * rowH <= oy + bottom * k; j++) {
      const y = oy + top * k + j * rowH;
      const Y = Math.abs((y - oy) / k / 1.3523);
      let f = 0;
      while (f < 17 && PY[f + 1] < Y) f++;
      const band = f + (Y - PY[f]) / (PY[f + 1] - PY[f]);
      const lat = band * 5 * (y < oy ? 1 : -1);
      for (let x = (j % 2) * pitch * 0.5; x <= w; x += pitch) {
        const lon = (x - ox) / k / (0.8487 * lerpAt(PX, band)) / DEG;
        if (lon > -180 && lon < 180 && isLand(lat, lon)) out.push([x, y]);
      }
    }
    return out;
  };
  let land = sample();
  while (land.length > n - KEY) {
    pitch *= 1.02;
    land = sample();
  }
  const [mx, my] = robinson(42.36, -71.1);
  const cx = ox + mx * k;
  const cy = oy + my * k;
  const ring = Math.max(pitch * 5, 17);
  const r = pitch * 0.34;
  const ink = land
    .filter(([x, y]) => Math.abs(Math.hypot(x - cx, y - cy) - ring) > pitch * 0.95)
    .map(([x, y]) => ({ x, y, r, s: INK }));
  const key = Array.from({ length: KEY }, (_, i) => {
    const a = (i / KEY) * TAU;
    return { x: cx + Math.cos(a) * ring, y: cy + Math.sin(a) * ring, r: Math.max(r, 1.5), s: INK };
  });
  return { ink, key };
};

/** MIT Critical Data: twelve columns of text, four languages across, three model
 *  families down. One marked word in each, always the same size: no result implied. */
export const corpora: Build = ({ w, h, n }) => {
  const fine = n > 1600;
  const chars = fine ? 21 : 16;
  const lines = 8;
  const gutter = chars * 0.3;
  const unitsW = chars * 4 + gutter * 3;
  const lead = 2;
  const unitsH = (lines - 1) * lead * 3 + gutter * 1.35 * 2 + 1;
  const p = Math.min(w / unitsW, h / unitsH);
  const x0 = (w - unitsW * p) / 2 + p / 2;
  const y0 = (h - unitsH * p) / 2 + p / 2;
  const r = p * 0.36;
  const rand = seeded(11);
  // each language keeps its own rhythm of word lengths
  const rhythm = [[2, 5], [5, 9], [1, 4], [2, 2]];
  const ink: Dot[] = [];
  const key: Dot[] = [];
  for (let col = 0; col < 4; col++)
    for (let row = 0; row < 3; row++) {
      const bx = x0 + col * (chars + gutter) * p;
      const by = y0 + row * ((lines - 1) * lead + gutter * 1.35) * p;
      const glyphs = col === 3;
      const marks = glyphs ? 4 : 2;
      const words: [number, number][][] = [];
      for (let l = 0; l < lines; l += glyphs ? 1.5 : 1) {
        const end = l > lines - 1.6 ? chars * (0.45 + rand() * 0.3) : chars - rand() * (glyphs ? 0 : 3);
        for (let c = 0; c < end; ) {
          const len = rhythm[col][0] + Math.floor(rand() * (rhythm[col][1] - rhythm[col][0] + 1));
          const word: [number, number][] = [];
          for (let i = 0; i < len && c + i < end; i++) {
            word.push([bx + (c + i) * p, by + l * lead * p]);
            if (glyphs) word.push([bx + (c + i) * p, by + (l * lead + 1) * p]);
          }
          if (word.length) words.push(word);
          c += len + 1;
        }
      }
      const fit = words.filter((word, i) => word.length >= marks && i > 2);
      const pick = fit[Math.floor(rand() * fit.length * 0.8)];
      for (const word of words)
        word.forEach(([x, y], i) => {
          if (word === pick && i < marks) key.push({ x, y, r: r * 1.3, s: INK });
          else ink.push({ x, y, r, s: INK });
        });
    }
  return { ink, key };
};

/** Quadrant: five kinds of thing, their members, and one question hopping across. */
export const graph: Build = ({ w, h, n }) => {
  const W = Math.min(w, h * 1.3);
  const H = Math.min(h, W / 1.05);
  const ox = (w - W) / 2;
  const oy = (h - H) / 2;
  const u = Math.min(W / 1.3, H);
  const q = u * (n > 1600 ? 0.0118 : 0.0145);
  const hubs: [number, number][] = [[0.24, 0.27], [0.67, 0.2], [0.5, 0.53], [0.2, 0.77], [0.8, 0.7]];
  const around = [9, 8, 7, 8, 10];
  type Node = { x: number; y: number; rings: number; hub: number };
  const rand = seeded(5);
  const nodes: Node[] = hubs.map(([x, y], i) => ({ x: ox + x * W, y: oy + y * H, rings: 4, hub: i }));
  hubs.forEach((_, i) => {
    const turn = rand() * TAU;
    for (let k = 0; k < around[i]; k++) {
      const a = turn + (k / around[i]) * TAU + (rand() - 0.5) * 0.3;
      const d = u * (0.135 + (k % 2) * 0.045 + rand() * 0.02);
      nodes.push({ x: nodes[i].x + Math.cos(a) * d, y: nodes[i].y + Math.sin(a) * d, rings: k % 3 === 0 ? 2 : 1, hub: i });
    }
  });
  const size = (v: Node) => (v.rings + 0.9) * q;
  // ease satellites apart so no two discs touch, and keep everything in frame
  for (let pass = 0; pass < 80; pass++)
    for (let i = 5; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = 0; j < nodes.length; j++) {
        if (i === j) continue;
        const b = nodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const d = Math.hypot(dx, dy) || 1;
        const want = size(a) + size(b) + u * 0.028;
        if (d < want) {
          a.x += (dx / d) * (want - d) * 0.3;
          a.y += (dy / d) * (want - d) * 0.3;
        }
      }
      a.x = Math.min(ox + W - size(a), Math.max(ox + size(a), a.x));
      a.y = Math.min(oy + H - size(a), Math.max(oy + size(a), a.y));
    }

  const ink: Dot[] = [];
  const key: Dot[] = [];
  const edge = (a: Node, b: Node): [number, number][] => {
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    const s = (size(a) + q * 0.4) / d;
    const e = 1 - (size(b) + q * 0.4) / d;
    return [[a.x + (b.x - a.x) * s, a.y + (b.y - a.y) * s], [a.x + (b.x - a.x) * e, a.y + (b.y - a.y) * e]];
  };
  const link = (a: Node, b: Node, r: number, s: number) => {
    const path = edge(a, b);
    const count = Math.max(2, Math.round(lengthOf(path) / (q * 1.5)));
    for (const [x, y] of along(path, count)) ink.push({ x, y, r, s });
  };
  const nearest = (hub: number, x: number, y: number) =>
    nodes.slice(5).filter((v) => v.hub === hub).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
  const start = nearest(3, ox, oy + H);
  const goal = nearest(1, ox + W, oy);
  const hops: [Node, Node][] = [[start, nodes[3]], [nodes[3], nodes[2]], [nodes[2], nodes[1]], [nodes[1], goal]];
  const onPath = (a: Node, b: Node) => hops.some(([c, d]) => (a === c && b === d) || (a === d && b === c));

  for (const [a, b] of [[0, 1], [0, 2], [0, 3], [1, 2], [1, 4], [2, 3], [2, 4], [3, 4]]) if (!onPath(nodes[a], nodes[b])) link(nodes[a], nodes[b], q * 0.2, SOFT);
  for (const v of nodes.slice(5)) if (!onPath(v, nodes[v.hub])) link(v, nodes[v.hub], q * 0.2, SOFT);
  for (const v of nodes) for (const [x, y] of disc(v.x, v.y, v.rings, q)) ink.push({ x, y, r: q * 0.4, s: INK });

  const spans = hops.map(([a, b]) => edge(a, b));
  const total = spans.reduce((d, s) => d + lengthOf(s), 0);
  let left = KEY;
  spans.forEach((s, i) => {
    const count = i === spans.length - 1 ? left : Math.max(2, Math.round((lengthOf(s) / total) * KEY));
    left -= count;
    for (const [x, y] of along(s, count)) key.push({ x, y, r: q * 0.46, s: INK });
  });
  return { ink, key };
};
