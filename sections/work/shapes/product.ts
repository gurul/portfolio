import { DEG, INK, KEY, SOFT, TAU, along, disc, inside, lengthOf, roundRect, seeded, type Build, type Dot, type Shape } from "./kit";

type P = [number, number];

/** PwC: loose trainee records on the left, drawn together into portfolio cards. */
export const portfolios: Build = ({ w, h, n }) => {
  const W = Math.min(w, h * 1.3);
  const H = Math.min(h, W * 0.84);
  const ox = (w - W) / 2;
  const oy = (h - H) / 2;
  const q = W * (n > 1600 ? 0.0118 : 0.0165);
  const ink: Dot[] = [];
  const key: Dot[] = [];
  const cw = W * 0.38;
  const ch = H * 0.78;
  const fan = W * 0.082;
  const cards = [0, 1, 2].map((i) => ({ x: ox + W - cw - (2 - i) * fan, y: oy + H - ch - i * fan * 0.72 }));
  const outline = (i: number) => roundRect(cards[i].x, cards[i].y, cw, ch, W * 0.03);

  for (let i = 0; i < 3; i++) {
    const path = outline(i);
    const hidden = cards.slice(0, i).map((_, k) => roundRect(cards[k].x - q, cards[k].y - q, cw + q * 2, ch + q * 2, W * 0.035));
    for (const [x, y] of along(path, Math.round(lengthOf(path, true) / q), true))
      if (!hidden.some((poly) => inside(poly, x, y))) ink.push({ x, y, r: q * 0.3, s: i * 0.28 });
  }

  // the front card: a person, a name, a few lines, three pieces of work
  const c = cards[0];
  const pad = cw * 0.12;
  const px = c.x + pad + cw * 0.15;
  const py = c.y + pad + cw * 0.1;
  for (const [x, y] of disc(px, py, 2, q * 0.95)) ink.push({ x, y, r: q * 0.4, s: INK });
  for (let k = 0; k < 4; k++) {
    const rad = cw * 0.15 - k * q * 0.95;
    if (rad < q) break;
    const count = Math.max(3, Math.round((rad * Math.PI) / (q * 0.98)));
    for (let i = 0; i <= count; i++) {
      const a = Math.PI + (i / count) * Math.PI;
      ink.push({ x: px + Math.cos(a) * rad, y: py + cw * 0.28 + Math.sin(a) * rad, r: q * 0.4, s: INK });
    }
  }
  const nameX = c.x + pad + cw * 0.37;
  const nameW = c.x + cw - pad - nameX;
  for (let i = 0; i < KEY; i++) {
    const row = i < 15 ? 0 : 1;
    key.push({ x: nameX + ((i % 15) / 14) * nameW, y: py + cw * 0.06 + row * q * 1.5, r: Math.min(q * 0.5, nameW / 32), s: INK });
  }
  const textY = c.y + ch * 0.44;
  const lineGap = ch * 0.058;
  [1, 0.94, 0.62].forEach((len, l) => {
    const span = (cw - pad * 2) * len;
    const count = Math.round(span / q);
    for (let i = 0; i < count; i++) ink.push({ x: c.x + pad + i * q, y: textY + l * lineGap, r: q * 0.3, s: SOFT });
  });
  const gap = cw * 0.06;
  const tile = (cw - pad * 2 - gap * 2) / 3;
  const cells = Math.max(3, Math.floor(tile / (q * 1.05)));
  for (let t = 0; t < 3; t++)
    for (let j = 0; j < cells; j++)
      for (let i = 0; i < cells; i++) {
        const tx = c.x + pad + t * (tile + gap) + (i / (cells - 1)) * tile;
        const ty = c.y + ch - pad - tile + (j / (cells - 1)) * tile;
        ink.push({ x: tx, y: ty, r: q * 0.36, s: [0, 0.35, 0.6][t] });
      }

  // records: same handful of fields each, nothing joining them up yet
  const rows = 11;
  const rand = seeded(23);
  for (let j = 0; j < rows; j++) {
    const y = oy + H * (0.03 + (j / (rows - 1)) * 0.94);
    for (let k = 0; k < 4; k++) ink.push({ x: ox + (k % 2) * q, y: y + (k < 2 ? -0.5 : 0.5) * q, r: q * 0.38, s: INK });
    const count = 9 + Math.floor(rand() * 6);
    for (let i = 0; i < count; i++) ink.push({ x: ox + q * (3 + i), y, r: q * 0.3, s: INK });
    const sx = ox + q * (4 + count);
    const ex = c.x - q * 1.4;
    const ey = c.y + ch * (0.07 + (j / (rows - 1)) * 0.86);
    const path: P[] = Array.from({ length: 25 }, (_, i) => {
      const t = i / 24;
      const e = t * t * (3 - 2 * t);
      return [sx + (ex - sx) * t, y + (ey - y) * e];
    });
    const m = Math.round(lengthOf(path) / (q * 1.35));
    for (const [x, yy] of along(path, m)) ink.push({ x, y: yy, r: q * 0.2, s: SOFT });
  }
  return { ink, key };
};

/** Comma Capital: a field running to the horizon, and the front thirty. */
export const thirty: Build = ({ w, h, n }) => {
  const W = Math.min(w, h * 1.3);
  const H = Math.min(h, W * 0.9);
  const cx = w / 2;
  const oy = (h - H) / 2;
  const cols = n > 1600 ? 53 : 43;
  const rows = Math.floor((n - KEY) / cols);
  const ink: Dot[] = [];
  const near = 1;
  const far = 3.6;
  for (let j = 0; j < rows; j++) {
    const z = near + (far - near) * (j / (rows - 1));
    const y = oy + H * (0.04 + 0.68 * ((1 / z - 1 / far) / (1 / near - 1 / far)));
    for (let i = 0; i < cols; i++) {
      const t = ((i + (j % 2) * 0.5) / (cols - 0.5)) * 2 - 1;
      ink.push({ x: cx + (t * W * 0.5) / z ** 0.62, y, r: Math.max(0.55, (W / cols) * 0.27 / z), s: 0.15 + 0.5 * (j / rows) });
    }
  }
  const key = Array.from({ length: KEY }, (_, i) => {
    const t = (i / (KEY - 1)) * 2 - 1;
    return { x: cx + t * (W / 2 - W / 70), y: oy + H * 0.93, r: (W / KEY) * 0.36, s: INK };
  });
  return { ink, key };
};

/** AfterQuery: the IDE-Bench grid. Fifteen models down, eighty tasks across,
 *  in tens so it can be counted. Every cell is identical: no scores are shown. */
export const bench: Build = ({ w, h }) => {
  const between = 0.9;
  const head = 3.4;
  const units = head + 80 + between * 7;
  const p = w / units;
  const rowH = Math.min(h / 15, p * 3.9);
  const y0 = (h - rowH * 14) / 2;
  const ink: Dot[] = [];
  const key: Dot[] = [];
  const marked = 47;
  for (let j = 0; j < 15; j++) {
    const y = y0 + j * rowH;
    key.push({ x: p * 0.75, y, r: p * 0.72, s: INK });
    for (let i = 0; i < 80; i++) {
      const dot = { x: (head + i + 0.5 + Math.floor(i / 10) * between) * p, y, r: p * 0.35, s: INK };
      if (i === marked) key.push({ ...dot, r: p * 0.5 });
      else ink.push(dot);
    }
  }
  return { ink, key };
};

/** Era, intern: a small device lifted apart into lid, board and tray. */
export const device: Build = ({ w, h, n }) => {
  const A = Math.min(w / 3.3, h / 3.12);
  const q = A * (n > 1600 ? 0.0345 : 0.045);
  const cx = w / 2;
  const lift = A * 0.86;
  const cy = h / 2 + A * 0.02;
  const ink: Dot[] = [];
  const key: Dot[] = [];
  const iso = (X: number, Y: number, z: number): P => [cx + (X - Y) * 0.82 * A, cy + (X + Y) * 0.32 * A - z];
  const plane = (path: P[], z: number) => path.map(([X, Y]) => iso(X, Y, z));
  const masks: P[][] = [];
  const put = (x: number, y: number, r: number, s: number) => {
    if (!masks.some((m) => inside(m, x, y))) ink.push({ x, y, r: q * r, s });
  };
  const stroke = (path: P[], r: number, s: number, closed = true, gap = 1) => {
    for (const [x, y] of along(path, Math.round(lengthOf(path, closed) / (q * gap)), closed)) put(x, y, r, s);
  };
  /** outline plus the side wall that faces us */
  const slab = (path: P[], z: number, depth: number, rows: number) => {
    const top = plane(path, z);
    stroke(top, 0.36, INK);
    for (let k = 1; k <= rows; k++) {
      const drop = (depth * k) / rows;
      for (const [x, y] of along(top, Math.round(lengthOf(top, true) / q), true)) if (!inside(top, x, y + 2)) put(x, y + drop, k === rows ? 0.36 : 0.22, k === rows ? INK : SOFT);
    }
    return top;
  };
  const silhouette = (path: P[], z: number, depth: number) => {
    const pad = path.map(([X, Y]): P => [X * 1.03, Y * 1.03]);
    masks.push(plane(pad, z), plane(pad, z - depth / 2), plane(pad, z - depth));
  };
  const circle = (X: number, Y: number, rad: number): P[] => Array.from({ length: 48 }, (_, i) => [X + Math.cos((i / 48) * TAU) * rad, Y + Math.sin((i / 48) * TAU) * rad]);
  const body = roundRect(-1, -1, 2, 2, 0.34);

  // lid: a round button and a speaker grille
  const zl = lift;
  const lidDepth = A * 0.09;
  slab(body, zl, lidDepth, 2);
  stroke(plane(circle(-0.12, -0.12, 0.5), zl), 0.36, INK);
  stroke(plane(circle(-0.12, -0.12, 0.4), zl), 0.24, SOFT);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) put(...iso(-0.32 + i * 0.08, 0.62 + j * 0.09, zl), 0.28, INK);
  silhouette(body, zl, lidDepth);

  // board: the accent is the chip everything else is wired to
  const plate = roundRect(-0.9, -0.9, 1.8, 1.8, 0.28);
  const boardDepth = A * 0.03;
  slab(plate, 0, boardDepth, 1);
  for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) {
    const [x, y] = iso(-0.02 + i * 0.085, 0.02 + j * 0.1, 0);
    key.push({ x, y, r: q * 0.56, s: INK });
  }
  const chip: P[] = [[-0.12, -0.08], [0.51, -0.08], [0.51, 0.52], [-0.12, 0.52]];
  stroke(plane(chip, 0), 0.24, INK);
  const traces: P[][] = [
    [[0.51, 0.02], [0.66, 0.02], [0.78, -0.1], [0.78, -0.5]],
    [[0.51, 0.14], [0.7, 0.14], [0.84, 0.0]],
    [[0.51, 0.34], [0.8, 0.34]],
    [[0.4, 0.52], [0.4, 0.7], [0.5, 0.8], [0.66, 0.8]],
    [[0.2, 0.52], [0.2, 0.82]],
    [[0.04, 0.52], [0.04, 0.66], [-0.1, 0.8], [-0.4, 0.8]],
    [[-0.12, 0.4], [-0.3, 0.4], [-0.42, 0.52], [-0.72, 0.52]],
    [[-0.12, 0.2], [-0.4, 0.2], [-0.5, 0.1], [-0.8, 0.1]],
  ];
  for (const t of traces) stroke(plane(t, 0), 0.22, SOFT, false);
  const block = (X: number, Y: number, c: number, r: number) => {
    for (let j = 0; j < r; j++) for (let i = 0; i < c; i++) put(...iso(X + i * 0.065, Y + j * 0.075, 0), 0.34, INK);
  };
  block(0.62, 0.56, 3, 3);
  block(-0.7, 0.6, 4, 3);
  block(0.62, -0.36, 2, 4);
  silhouette(plate, 0, boardDepth);

  // tray: deep wall, a battery sitting in it
  const zt = -lift;
  const trayDepth = A * 0.2;
  slab(body, zt, trayDepth, 4);
  stroke(plane(roundRect(-0.9, -0.9, 1.8, 1.8, 0.28), zt), 0.26, SOFT);
  const cell = roundRect(-0.55, -0.1, 1.2, 0.8, 0.1);
  stroke(plane(cell, zt), 0.34, INK);
  for (let j = 0; j < 7; j++) for (let i = 0; i < 13; i++) put(...iso(-0.47 + i * 0.087, -0.01 + j * 0.103, zt), 0.22, SOFT);

  // the axes the parts travel along
  const r45 = 1 - 0.34 * (1 - Math.cos(45 * DEG));
  for (const [X, Y] of [[r45, -r45], [-r45, r45], [r45, r45]]) {
    const [x, top] = iso(X, Y, zl - lidDepth);
    const [, end] = iso(X, Y, zt);
    for (let y = top + q * 1.6; y < end - q; y += q * 1.7) if (!masks.slice(3).some((m) => inside(m, x, y))) ink.push({ x, y, r: q * 0.18, s: SOFT });
  }
  return { ink, key };
};

export type Voice = Shape & { live: { pitch: number; rest: number } };

/** Era, now: a voice note. The thirty are its playhead. */
export const voice = ({ w, h, n }: { w: number; h: number; n: number }): Voice => {
  const cols = n > 1600 ? 73 : 53;
  const p = w / cols;
  const tall = Math.min(45, Math.floor((h * 0.84) / p));
  const rand = seeded(8);
  // phrases: centre, spread, loudness, with breaths between them
  const say = [[0.05, 0.02, 0.35], [0.11, 0.028, 0.8], [0.18, 0.02, 0.5], [0.29, 0.026, 0.72], [0.355, 0.03, 1], [0.43, 0.022, 0.6], [0.55, 0.03, 0.86], [0.615, 0.02, 0.55], [0.68, 0.028, 0.95], [0.8, 0.022, 0.5], [0.86, 0.026, 0.74], [0.93, 0.02, 0.34]];
  const ink: Dot[] = [];
  for (let c = 0; c < cols; c++) {
    const t = (c + 0.5) / cols;
    const loud = say.reduce((m, [at, spread, amp]) => Math.max(m, amp * Math.exp(-(((t - at) / spread) ** 2) / 2)), 0.03);
    const count = Math.max(0, Math.round((loud * (0.62 + 0.38 * rand()) * tall - 1) / 2));
    for (let k = -count; k <= count; k++) ink.push({ x: (c + 0.5) * p, y: h / 2 + k * p, r: p * 0.35, s: INK });
  }
  const reach = Math.min(h * 0.84, p * 46) / 2;
  const key = Array.from({ length: KEY }, (_, i) => ({ x: w * 0.5, y: h / 2 + ((i / (KEY - 1)) * 2 - 1) * reach, r: Math.min(p * 0.35, reach / 34), s: INK }));
  return { ink, key, live: { pitch: p, rest: 0.5 } };
};

